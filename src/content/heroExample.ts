import type { Drawing } from "@/components/Redraw";

/**
 * The example drawn next to the headline: refund emails handled by hand, redrawn as an AI workflow.
 * It shows judgment, not just moving data: the agent checks each case against the policy and sends
 * the unclear ones to a person with its reasoning. It's an illustration, not a claim about a client.
 * Company pages can set their own example (see companies/index.ts).
 */
export const heroExample: Drawing = {
  sketchTitle: "Every refund email, by hand",
  manual: ["read what they want", "find their order", "check the refund policy", "refund, or ask a manager"],
  aiTitle: "With AI, on every refund email",
  steps: [
    { label: "Refund email arrives" },
    { label: "Agent finds the order" },
    { label: "Checks it against the policy" },
    { label: "Unclear? Sent to you", note: "with its reasoning", human: true },
    { label: "Clear case: refunded" },
  ],
  closest: "aladdin",
};
