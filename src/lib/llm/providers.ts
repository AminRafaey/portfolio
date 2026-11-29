/**
 * Talks to the model providers with plain fetch, so there are no SDK
 * versions to keep up with. Gemini and OpenAI share the OpenAI chat
 * format; Claude uses a forced tool call to return JSON.
 */

export type ProviderName = "gemini" | "anthropic" | "openai";

export const providerLabels: Record<ProviderName, string> = {
  gemini: "Gemini",
  anthropic: "Claude",
  openai: "OpenAI",
};

export type ProviderResult = { data: unknown; tokens: number | null; model: string };

export class ProviderError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

const MAX_OUTPUT_TOKENS = 2500;

export function configuredProviders(): ProviderName[] {
  const order = (process.env.AI_PROVIDERS || "openai,gemini,anthropic")
    .split(",")
    .map((p) => p.trim().toLowerCase())
    .filter((p): p is ProviderName => p === "gemini" || p === "anthropic" || p === "openai");
  const hasKey: Record<ProviderName, boolean> = {
    gemini: Boolean(process.env.GEMINI_API_KEY),
    anthropic: Boolean(process.env.ANTHROPIC_API_KEY),
    openai: Boolean(process.env.OPENAI_API_KEY),
  };
  return Array.from(new Set(order)).filter((p) => hasKey[p]);
}

export async function callProvider(
  provider: ProviderName,
  system: string,
  user: string,
  schema: object,
  signal: AbortSignal,
): Promise<ProviderResult> {
  switch (provider) {
    case "anthropic":
      return callAnthropic(system, user, schema, signal);
    case "gemini":
      return callOpenAIFormat(
        {
          baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
          key: process.env.GEMINI_API_KEY ?? "",
          model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
          tokenParam: "max_tokens",
        },
        system,
        user,
        schema,
        signal,
      );
    case "openai":
      return callOpenAIFormat(
        {
          baseUrl: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
          key: process.env.OPENAI_API_KEY ?? "",
          model: process.env.OPENAI_MODEL || "gpt-6.1-terra",
          tokenParam: "max_completion_tokens",
        },
        system,
        user,
        schema,
        signal,
      );
  }
}

type OpenAIFormatOptions = { baseUrl: string; key: string; model: string; tokenParam: string };

async function callOpenAIFormat(
  opts: OpenAIFormatOptions,
  system: string,
  user: string,
  schema: object,
  signal: AbortSignal,
): Promise<ProviderResult> {
  // First try strict structured output. If the model or endpoint rejects a
  // parameter, retry once with plain JSON mode and the schema in the prompt.
  const attempts: { extra: Record<string, unknown>; schemaInPrompt: boolean }[] = [
    {
      extra: {
        response_format: { type: "json_schema", json_schema: { name: "work_order_answer", strict: true, schema } },
        reasoning_effort: "low",
      },
      schemaInPrompt: false,
    },
    { extra: { response_format: { type: "json_object" } }, schemaInPrompt: true },
  ];

  let lastError: Error = new ProviderError("No attempt made");
  for (const attempt of attempts) {
    const systemContent = attempt.schemaInPrompt
      ? `${system}\n\nReturn only a JSON object that matches this JSON schema:\n${JSON.stringify(schema)}`
      : system;
    const res = await fetch(`${opts.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { authorization: `Bearer ${opts.key}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: opts.model,
        messages: [
          { role: "system", content: systemContent },
          { role: "user", content: user },
        ],
        [opts.tokenParam]: MAX_OUTPUT_TOKENS,
        ...attempt.extra,
      }),
      signal,
      cache: "no-store",
    });
    if (res.status === 400) {
      lastError = new ProviderError(`400: ${(await res.text()).slice(0, 300)}`, 400);
      continue;
    }
    if (!res.ok) throw new ProviderError(`${res.status}: ${(await res.text()).slice(0, 300)}`, res.status);
    const json = (await res.json()) as {
      choices?: { message?: { content?: string | null } }[];
      usage?: { total_tokens?: number };
    };
    const content = json.choices?.[0]?.message?.content;
    if (!content) throw new ProviderError("The model returned no content");
    return { data: parseJsonLoose(content), tokens: json.usage?.total_tokens ?? null, model: opts.model };
  }
  throw lastError;
}

async function callAnthropic(system: string, user: string, schema: object, signal: AbortSignal): Promise<ProviderResult> {
  const model = process.env.ANTHROPIC_MODEL || "claude-haiku-5-5";
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": process.env.ANTHROPIC_API_KEY ?? "",
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model,
      max_tokens: MAX_OUTPUT_TOKENS,
      system,
      messages: [{ role: "user", content: user }],
      tools: [{ name: "write_work_order", description: "Write the answer section of the work order.", input_schema: schema }],
      tool_choice: { type: "tool", name: "write_work_order" },
    }),
    signal,
    cache: "no-store",
  });
  if (!res.ok) throw new ProviderError(`${res.status}: ${(await res.text()).slice(0, 300)}`, res.status);
  const json = (await res.json()) as {
    content?: { type: string; input?: unknown }[];
    usage?: { input_tokens?: number; output_tokens?: number };
  };
  const block = json.content?.find((b) => b.type === "tool_use");
  if (!block?.input) throw new ProviderError("Claude returned no tool call");
  const tokens = json.usage ? (json.usage.input_tokens ?? 0) + (json.usage.output_tokens ?? 0) : null;
  return { data: block.input, tokens, model };
}

/** Accepts JSON with or without code fences or stray text around it. */
export function parseJsonLoose(text: string): unknown {
  const trimmed = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(trimmed.slice(start, end + 1));
    throw new ProviderError("The model didn't return JSON");
  }
}
