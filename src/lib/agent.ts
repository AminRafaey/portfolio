import { demoAnswer, demoUnavailable, matchesDemo } from "../content/demoAnswers";
import { ground } from "./grounding";
import { budgetLeft, spendTokens } from "./limits";
import { buildSystemPrompt, wrapVisitorText } from "./llm/prompt";
import { callProvider, configuredProviders, type ProviderName } from "./llm/providers";
import { answerJsonSchema } from "./llm/schema";
import { buildTrace } from "./trace";
import type { WorkOrderResult } from "./types";

const PROVIDER_TIMEOUT_MS = 25_000;
/** Counted against the budget when a provider doesn't report usage. */
const UNKNOWN_USAGE_TOKENS = 4000;

function prepared(
  text: string,
  flagged: boolean,
  started: number,
  reason: "no_key" | "budget" | "providers_failed",
  fallbackFrom: ProviderName[] = [],
): WorkOrderResult {
  const isDemo = matchesDemo(text);
  const base = isDemo ? demoAnswer : demoUnavailable;
  const answer = isDemo
    ? base
    : {
        ...base,
        note:
          reason === "budget"
            ? "I've reached today's limit for AI answers, so I'll answer this one myself."
            : reason === "providers_failed"
              ? "My answer engine is busy right now, so I'll answer this one myself."
              : base.note,
      };
  const grounded = isDemo ? ground(answer) : { answer, removed: 0, fallback: true };
  return {
    ok: true,
    answer: grounded.answer,
    fallback: grounded.fallback,
    trace: buildTrace(grounded.answer, {
      provider: "demo",
      model: "",
      ms: Date.now() - started,
      tokens: null,
      removed: 0,
      flagged,
      fallbackFrom,
      demoReason: reason,
    }),
  };
}

/** Answers one work order: tries each configured provider in order, then grounds the answer. */
export async function answerWorkOrder(text: string, flagged: boolean): Promise<WorkOrderResult> {
  const started = Date.now();
  const providers = configuredProviders();
  if (providers.length === 0) return prepared(text, flagged, started, "no_key");
  if (!(await budgetLeft())) return prepared(text, flagged, started, "budget");

  const system = buildSystemPrompt();
  const user = wrapVisitorText(text);
  const schema = answerJsonSchema();
  const failed: ProviderName[] = [];

  for (const provider of providers) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);
    try {
      const result = await callProvider(provider, system, user, schema, controller.signal);
      const grounded = ground(result.data);
      await spendTokens(result.tokens ?? UNKNOWN_USAGE_TOKENS);
      return {
        ok: true,
        answer: grounded.answer,
        fallback: grounded.fallback,
        trace: buildTrace(grounded.answer, {
          provider,
          model: result.model,
          ms: Date.now() - started,
          tokens: result.tokens,
          removed: grounded.removed,
          flagged,
          fallbackFrom: failed,
        }),
      };
    } catch (error) {
      failed.push(provider);
      // Log the provider and the error only. Never log what the visitor wrote.
      console.error(`[work-order] ${provider} failed: ${(error as Error).message}`);
    } finally {
      clearTimeout(timer);
    }
  }

  if (matchesDemo(text)) return prepared(text, flagged, started, "providers_failed", failed);
  return { ok: false, code: "unavailable", error: "My answer engine is busy right now. Get a 2-minute video reply instead." };
}
