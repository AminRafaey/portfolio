import type { RunStep } from "@/components/RunTrace";

/**
 * A real run of this site's agent, recorded on the live site on 30 Nov 2026.
 * It sits next to the empty work order so visitors see what they'll get before they type.
 * If you replace it, copy the numbers from a real run's trace.
 */
export const sampleRun: { problem: string; steps: RunStep[]; model: string; tokens: number; ms: number } = {
  problem: "Our support team reads every refund request and decides by hand whether it meets the policy",
  steps: [
    { label: "Read", detail: "Your team manually checks every refund request against its policy." },
    { label: "Used", detail: "Aladdin, and staged rollouts at Meetovo and TKTURNERS" },
    { label: "Planned", detail: "3 steps, and 1 approach to rule out first" },
    { label: "Checked", detail: "Every line points to a verified fact." },
  ],
  model: "gpt-6.1-terra",
  tokens: 3251,
  ms: 8700,
};
