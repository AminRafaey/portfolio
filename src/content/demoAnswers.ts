import type { AgentAnswer } from "@/lib/types";

/**
 * Used when no AI key is set, or when the free quota runs out.
 * It answers the example in the empty field, so the flow works in a preview.
 */
export const demoAnswer: AgentAnswer = {
  kind: "problem",
  restated: "Your team types supplier invoices into QuickBooks by hand every week.",
  manual_steps: ["open each PDF invoice", "type supplier and amounts", "check it against the order", "file the PDF"],
  steps: [
    {
      label: "Invoice arrives",
      text: "Each new invoice starts the flow on its own, so nobody opens PDFs one by one.",
      human: false,
      fact_ids: ["integrations"],
    },
    {
      label: "Agent reads the fields",
      text: "Every supplier lays out invoices differently, so an AI agent pulls the supplier, amounts and order number, and its output is checked against a schema.",
      human: false,
      fact_ids: ["aladdin-reliability", "aladdin-pipelines"],
    },
    {
      label: "Totals checked against the order",
      text: "A misread total costs real money, so every invoice is compared with its order before anything is drafted.",
      human: false,
      fact_ids: ["aladdin-reliability"],
    },
    {
      label: "Mismatch? You decide",
      text: "Unclear invoices come to a person with the agent's reasoning, the same human review step Aladdin has before anything goes out.",
      human: true,
      fact_ids: ["aladdin-reliability"],
    },
    {
      label: "Draft bill in QuickBooks",
      text: "Clear invoices become draft bills, so your accountant reviews instead of typing.",
      human: false,
      fact_ids: ["integrations"],
    },
  ],
  ruled_out: [
    {
      approach: "Posting bills on its own",
      reason: "Not until the checks have proven themselves on your real invoices.",
      fact_ids: ["aladdin-reliability", "staged-rollouts"],
    },
    {
      approach: "The biggest model on every invoice",
      reason: "Most invoices are routine. A small model can take the first pass, like the one I trained for Aladdin.",
      fact_ids: ["aladdin-first-pass-model"],
    },
  ],
  closest_work_order: "aladdin",
  set_aside: [
    { work_order: "almohanad", reason: "It's ERP work, but nothing in it reads documents with AI." },
    { work_order: "voxento", reason: "Your problem has no voice part." },
  ],
  matches: [],
  gaps: [],
  note: "",
};

/** True when the visitor's text is the example, or close to it. */
export function matchesDemo(text: string): boolean {
  const t = text.toLowerCase();
  return t.includes("invoice") && (t.includes("quickbooks") || t.includes("by hand") || t.includes("type"));
}

export const demoUnavailable: AgentAnswer = {
  kind: "problem",
  restated: "",
  manual_steps: [],
  steps: [],
  ruled_out: [],
  closest_work_order: "none",
  set_aside: [],
  matches: [],
  gaps: [],
  note: "This preview isn't connected to an AI model yet, so I'll answer this one myself.",
};
