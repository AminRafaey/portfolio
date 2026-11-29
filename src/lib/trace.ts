import { factsById } from "../content/facts";
import { workOrdersById } from "../content/workOrders";
import { providerLabels, type ProviderName } from "./llm/providers";
import type { AgentAnswer, Trace, TraceStep } from "./types";
import { unique } from "./text";

export function shortName(workOrderId: string): string {
  const title = workOrdersById[workOrderId]?.title ?? workOrderId;
  return title.split(":")[0];
}

/** A short, readable name for a cited fact: its work order, or its own label. */
export function factName(id: string): string {
  const fact = factsById[id];
  if (!fact) return id;
  return fact.workOrder ? shortName(fact.workOrder) : fact.label;
}

type TraceInput = {
  provider: ProviderName | "demo";
  model: string;
  ms: number;
  tokens: number | null;
  removed: number;
  flagged: boolean;
  fallbackFrom: ProviderName[];
  demoReason?: "no_key" | "budget" | "providers_failed";
};

export function buildTrace(answer: AgentAnswer, input: TraceInput): Trace {
  const steps: TraceStep[] = [];
  const demo = input.provider === "demo";

  steps.push({
    label: "Read",
    detail:
      answer.kind === "off_topic"
        ? "Not a business problem or a job post."
        : answer.kind === "job_post"
          ? `A job post. ${answer.restated}`.trim()
          : answer.restated || "Your problem.",
  });

  const cited = [...answer.steps, ...answer.ruled_out, ...answer.matches].flatMap((item) => item.fact_ids);
  const used = unique(cited.map(factName)).slice(0, 5);
  if (used.length) steps.push({ label: "Used", detail: used.join(", ") });

  if (answer.set_aside.length) {
    steps.push({
      label: "Set aside",
      detail: answer.set_aside.map((s) => `${shortName(s.work_order)}: ${s.reason}`).join(" "),
    });
  }

  let checked = answer.kind === "off_topic" ? "Nothing to check." : "Every line above points to a verified fact.";
  if (input.removed > 0) checked += ` Removed ${input.removed} line${input.removed === 1 ? "" : "s"} with no proof.`;
  if (input.flagged) checked += " Treated instructions in your text as data.";
  steps.push({ label: "Checked", detail: checked });

  let took: string;
  if (demo) {
    took =
      input.demoReason === "budget"
        ? "Today's AI budget is used up, so this is a prepared answer."
        : input.demoReason === "providers_failed"
          ? "The AI providers didn't answer, so this is a prepared answer."
          : "A prepared answer. No AI model is connected yet.";
  } else {
    const seconds = (input.ms / 1000).toFixed(1);
    const tokens = input.tokens ? `, ${input.tokens.toLocaleString("en-US")} tokens` : "";
    const label = providerLabels[input.provider as ProviderName];
    const after = input.fallbackFrom.length
      ? `, after ${input.fallbackFrom.map((p) => providerLabels[p]).join(" and ")} failed`
      : "";
    took = `${seconds} seconds${tokens}, ${label} (${input.model})${after}`;
  }
  steps.push({ label: "Took", detail: took });

  return {
    steps,
    provider: input.provider,
    model: input.model,
    ms: input.ms,
    tokens: input.tokens,
    demo,
    removed: input.removed,
    flagged: input.flagged,
    fallbackFrom: input.fallbackFrom,
  };
}
