import type { AgentAnswer } from "@/lib/types";

/**
 * Used when no AI key is set, or when the free quota runs out.
 * It answers the example in the empty box, so the flow works in a preview.
 */
export const demoAnswer: AgentAnswer = {
  kind: "problem",
  restated: "Your team copies lead details from emails into your CRM by hand every morning.",
  steps: [
    {
      text: "Pull 50 real emails from last month and write down the correct CRM entry for each. That becomes the test every change has to pass.",
      fact_ids: ["meetovo-ai-funnels", "aladdin-evals"],
    },
    {
      text: "Build an agent that reads each email, fills in the fields and says how sure it is. When it isn't sure, a person checks it first.",
      fact_ids: ["aladdin-reliability", "aladdin-pipelines"],
    },
    {
      text: "Run it next to your team for two weeks and compare it with the test. Then switch it on for the emails it gets right.",
      fact_ids: ["staged-rollouts"],
    },
  ],
  ruled_out: [
    {
      approach: "Fully automatic on day one",
      reason: "One wrong entry in your CRM costs more than the minutes it saves.",
      fact_ids: ["aladdin-reliability"],
    },
    {
      approach: "The biggest model on every email",
      reason: "Most emails are simple. A small model can sort them first, like the one I trained for Aladdin.",
      fact_ids: ["aladdin-first-pass-model"],
    },
  ],
  closest_work_order: "aladdin",
  set_aside: [
    { work_order: "voxento", reason: "Your problem has no voice part." },
    { work_order: "sneaqs", reason: "It's about stock, not leads." },
  ],
  matches: [],
  gaps: [],
  note: "",
};

/** True when the visitor's text is the example, or close to it. */
export function matchesDemo(text: string): boolean {
  const t = text.toLowerCase();
  return t.includes("email") && t.includes("crm");
}

export const demoUnavailable: AgentAnswer = {
  kind: "problem",
  restated: "",
  steps: [],
  ruled_out: [],
  closest_work_order: "none",
  set_aside: [],
  matches: [],
  gaps: [],
  note: "This preview isn't connected to an AI model yet, so I'll answer this one myself.",
};
