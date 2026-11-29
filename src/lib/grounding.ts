import { z } from "zod";
import { factsById } from "../content/facts";
import { openWorkOrdersById } from "../content/openWorkOrders";
import { workOrdersById } from "../content/workOrders";
import type { AgentAnswer } from "./types";
import { cleanLine, unique } from "./text";

const ids = z.array(z.string()).catch([]);

const LooseAnswer = z.object({
  kind: z.enum(["problem", "job_post", "off_topic"]).catch("off_topic"),
  restated: z.string().catch(""),
  steps: z.array(z.object({ text: z.string().catch(""), fact_ids: ids })).catch([]),
  ruled_out: z
    .array(z.object({ approach: z.string().catch(""), reason: z.string().catch(""), fact_ids: ids }))
    .catch([]),
  closest_work_order: z.string().catch("none"),
  set_aside: z.array(z.object({ work_order: z.string().catch(""), reason: z.string().catch("") })).catch([]),
  matches: z.array(z.object({ requirement: z.string().catch(""), fact_ids: ids })).catch([]),
  gaps: z
    .array(z.object({ requirement: z.string().catch(""), plan: z.string().catch(""), open_work_order: z.string().catch("none") }))
    .catch([]),
  note: z.string().catch(""),
});

export type Grounded = {
  answer: AgentAnswer;
  /** Lines dropped because they cited no verified fact. */
  removed: number;
  /** True when there isn't enough backed content, so Amin should answer himself. */
  fallback: boolean;
};

const validFactIds = (list: string[]) => {
  const known = unique(list).filter((id) => id in factsById);
  return known.length === list.length && known.length > 0 ? known : null;
};

/**
 * The honesty check. Every line the model wrote must cite facts that exist.
 * Lines that don't are removed, and too few lines means a fallback answer.
 */
export function ground(raw: unknown): Grounded {
  const parsed = LooseAnswer.safeParse(raw);
  if (!parsed.success) throw new Error("The answer didn't match the expected shape");
  const a = parsed.data;
  let removed = 0;

  const keep = <T extends { fact_ids: string[] }>(items: T[], max: number, hasText: (item: T) => boolean) => {
    const kept: (T & { fact_ids: string[] })[] = [];
    for (const item of items) {
      const factIds = validFactIds(item.fact_ids);
      if (!factIds || !hasText(item)) {
        removed += 1;
        continue;
      }
      if (kept.length < max) kept.push({ ...item, fact_ids: factIds });
    }
    return kept;
  };

  const isProblem = a.kind === "problem";
  const isJobPost = a.kind === "job_post";

  const steps = isProblem
    ? keep(a.steps.map((s) => ({ ...s, text: cleanLine(s.text, 320) })), 3, (s) => s.text.length > 0)
    : [];
  const ruledOut = isProblem
    ? keep(
        a.ruled_out.map((r) => ({ ...r, approach: cleanLine(r.approach, 120), reason: cleanLine(r.reason, 220) })),
        2,
        (r) => r.approach.length > 0 && r.reason.length > 0,
      )
    : [];
  const matches = isJobPost
    ? keep(a.matches.map((m) => ({ ...m, requirement: cleanLine(m.requirement, 160) })), 5, (m) => m.requirement.length > 0)
    : [];
  const gaps = isJobPost
    ? a.gaps
        .map((g) => ({
          requirement: cleanLine(g.requirement, 160),
          plan: cleanLine(g.plan, 240),
          open_work_order: g.open_work_order in openWorkOrdersById ? g.open_work_order : "none",
        }))
        .filter((g) => g.requirement && g.plan)
        .slice(0, 3)
    : [];

  let closest = a.closest_work_order in workOrdersById ? a.closest_work_order : "none";
  if (closest === "none" && a.kind !== "off_topic") {
    const counts = new Map<string, number>();
    for (const item of [...steps, ...matches]) {
      for (const id of item.fact_ids) {
        const wo = factsById[id]?.workOrder;
        if (wo) counts.set(wo, (counts.get(wo) ?? 0) + 1);
      }
    }
    const best = [...counts.entries()].sort((x, y) => y[1] - x[1])[0];
    if (best) closest = best[0];
  }

  const setAside =
    a.kind === "off_topic"
      ? []
      : a.set_aside
          .filter((s) => s.work_order in workOrdersById && s.work_order !== closest)
          .map((s) => ({ work_order: s.work_order, reason: cleanLine(s.reason, 160) }))
          .filter((s) => s.reason)
          .slice(0, 3);

  const answer: AgentAnswer = {
    kind: a.kind,
    restated: cleanLine(a.restated, 200),
    steps,
    ruled_out: ruledOut,
    closest_work_order: a.kind === "off_topic" ? "none" : closest,
    set_aside: setAside,
    matches,
    gaps,
    note: cleanLine(a.note, 400),
  };

  const fallback = (isProblem && steps.length < 2) || (isJobPost && matches.length < 2);
  return { answer, removed, fallback };
}
