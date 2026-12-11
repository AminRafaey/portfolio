import { factsById } from "../content/facts";
import { openWorkOrdersById } from "../content/openWorkOrders";
import { workOrdersById } from "../content/workOrders";
import { providerLabels, type ProviderName } from "./llm/providers";
import type { AgentAnswer, Trace } from "./types";

/**
 * Keeps a copy of each work order and video reply request in Airtable, so Amin can read them.
 * Needs AIRTABLE_TOKEN (a personal access token with data.records:write on the base)
 * and AIRTABLE_BASE_ID. Without them nothing is stored and the site works as before.
 */
export const TABLES = { workOrders: "Work orders", videoRequests: "Video requests", away: "Away from work" } as const;

/** Airtable settings from the environment. AIRTABLE_API_URL is only for tests against a local stand-in. */
export function airtableConfig(): { token: string; base: string; api: string } | null {
  const token = process.env.AIRTABLE_TOKEN;
  const base = process.env.AIRTABLE_BASE_ID;
  const api = process.env.AIRTABLE_API_URL || "https://api.airtable.com/v0";
  return token && base ? { token, base, api } : null;
}

export function storeEnabled(): boolean {
  return airtableConfig() !== null;
}

async function createRecord(table: string, fields: Record<string, unknown>): Promise<boolean> {
  const c = airtableConfig();
  if (!c) return false;
  try {
    const res = await fetch(`${c.api}/${c.base}/${encodeURIComponent(table)}`, {
      method: "POST",
      headers: { authorization: `Bearer ${c.token}`, "content-type": "application/json" },
      // typecast lets Airtable add a select option the table doesn't have yet.
      body: JSON.stringify({ records: [{ fields }], typecast: true }),
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error(`[store] ${table}: Airtable ${res.status} ${(await res.text()).slice(0, 300)}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error(`[store] ${table}: ${(error as Error).message}`);
    return false;
  }
}

const KIND_NAMES: Record<AgentAnswer["kind"], string> = {
  problem: "Problem",
  job_post: "Job post",
  off_topic: "Off topic",
};

function labels(ids: string[]): string {
  return ids.map((id) => factsById[id]?.label ?? id).join(", ");
}

/** The answer as plain text, the way the visitor saw it. */
export function answerText(answer: AgentAnswer, fallback: boolean): string {
  const lines: string[] = [];
  if (answer.kind === "off_topic" || fallback) {
    lines.push(fallback ? "Offered a video reply instead of an answer." : "Off topic.");
    if (answer.note) lines.push(answer.note);
    return lines.join("\n");
  }
  if (answer.kind === "job_post") {
    lines.push("Where I match");
    for (const m of answer.matches) lines.push(`- ${m.requirement} (${labels(m.fact_ids)})`);
    if (answer.gaps.length) {
      lines.push("", "Where I'm still building");
      for (const g of answer.gaps) {
        const open = openWorkOrdersById[g.open_work_order];
        lines.push(`- ${g.requirement}: ${g.plan}${open ? ` (open work order: ${open.skill})` : ""}`);
      }
    }
  } else {
    if (answer.manual_steps.length) lines.push(`By hand today: ${answer.manual_steps.join(", ")}`, "");
    lines.push("The workflow");
    answer.steps.forEach((s, i) =>
      lines.push(`${i + 1}. ${s.label}${s.human ? " (a person decides)" : ""}: ${s.text} (${labels(s.fact_ids)})`),
    );
    if (answer.ruled_out.length) {
      lines.push("", "What I'd rule out first");
      for (const r of answer.ruled_out) lines.push(`- ${r.approach}: ${r.reason}`);
    }
  }
  return lines.join("\n");
}

export function saveWorkOrder(input: {
  number: string;
  text: string;
  answer: AgentAnswer;
  fallback: boolean;
  trace: Trace;
}): Promise<boolean> {
  const { answer, trace } = input;
  const closest = workOrdersById[answer.closest_work_order]?.title.split(":")[0] ?? "";
  const provider = trace.demo ? "Prepared answer" : (providerLabels[trace.provider as ProviderName] ?? trace.provider);
  return createRecord(TABLES.workOrders, {
    "Work order": input.number || "Unnumbered",
    Kind: KIND_NAMES[answer.kind],
    Status: "New",
    "Visitor text": input.text,
    Restated: answer.restated,
    Answer: answerText(answer, input.fallback),
    "Closest work order": closest,
    "Video reply offered": input.fallback,
    "Instructions in text": trace.flagged,
    "Lines removed": trace.removed,
    Provider: provider,
    Model: trace.demo ? "" : trace.model,
    Tokens: trace.tokens ?? undefined,
    Seconds: Math.round(trace.ms / 100) / 10,
  });
}

export function saveVideoRequest(input: { email: string; name: string; workOrder: string; problem: string }): Promise<boolean> {
  return createRecord(TABLES.videoRequests, {
    Email: input.email,
    Name: input.name,
    "Work order": input.workOrder,
    Problem: input.problem,
    Status: "New",
  });
}
