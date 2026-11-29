import type { OpenWorkOrder } from "@/lib/types";

/**
 * Open work orders: senior applied AI skills Amin is building in public.
 * They are never claimed as experience. The agent may only mention one as
 * something being built now. When the proof is live, set status to "closed",
 * add the proof link, and add a matching fact to facts.ts.
 */
export const openWorkOrders: OpenWorkOrder[] = [
  {
    id: "evals-ci",
    skill: "Evals that gate every change",
    plan: "Every change to this site's prompt has to pass its test set in GitHub Actions before it ships.",
    status: "open",
  },
  {
    id: "graders-vs-humans",
    skill: "Graders that agree with people",
    plan: "Grade this site's answers by hand, then measure how often the automated grader agrees with me.",
    status: "open",
  },
  {
    id: "provider-fallback",
    skill: "Fallback across model providers",
    plan: "This site's agent switches providers when one fails. It closes when a failure test in the eval set proves it.",
    status: "open",
  },
  {
    id: "injection-defense",
    skill: "Defense against prompt injection",
    plan: "Turn every attack this site's agent stops into a permanent test, and publish the list.",
    status: "open",
  },
  {
    id: "measured-retrieval",
    skill: "Retrieval I can measure",
    plan: "Search across my work orders, scored by hit rate on a test set.",
    status: "open",
  },
  {
    id: "tracing",
    skill: "Full tracing of agent runs",
    plan: "Send every run of this site's agent to a tracing tool and show a sample trace here.",
    status: "open",
  },
  {
    id: "production-python",
    skill: "Production Python",
    plan: "Grow this site's Python eval harness into a small, tested service.",
    status: "open",
  },
];

export const openWorkOrdersById: Record<string, OpenWorkOrder> = Object.fromEntries(
  openWorkOrders.map((o) => [o.id, o]),
);
