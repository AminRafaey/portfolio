import type { Drawing } from "@/components/Redraw";
import type { AgentAnswer } from "@/lib/types";

/**
 * One page per company you apply to, at /for/<slug>.
 * Generate the answer in the application chat, read every line, then add it here.
 * These pages are never indexed by search engines.
 */
export type CompanyPage = {
  slug: string;
  company: string;
  role: string;
  jobUrl?: string;
  /** Your Loom for this company. */
  loomUrl?: string;
  /** Two or three sentences about their business, in your words. */
  intro: string;
  /**
   * Optional: a manual task from their own business, drawn the way the home page draws the refund inbox.
   * Every word is yours, so keep it to what their business plainly does.
   */
  example?: Drawing;
  answer: AgentAnswer;
};

export const companies: Record<string, CompanyPage> = {
  example: {
    slug: "example",
    company: "Example Co",
    role: "Senior Applied AI Engineer",
    intro:
      "This is an example of the page each company gets. It opens with the work order already filled in for their role, so they don't have to type anything.",
    answer: {
      kind: "job_post",
      restated: "A senior applied AI engineer to build and run agents in production.",
      manual_steps: [],
      steps: [],
      ruled_out: [],
      closest_work_order: "aladdin",
      set_aside: [{ work_order: "stackcard", reason: "It has no AI part." }],
      matches: [
        { requirement: "Ship tool-using agents to production", fact_ids: ["aladdin-pipelines", "aladdin-reliability"] },
        { requirement: "Handle model failures gracefully", fact_ids: ["voxento-voice-guide", "aladdin-reliability"] },
        { requirement: "Build evals for AI output", fact_ids: ["aladdin-evals", "meetovo-ai-funnels"] },
        { requirement: "Own production, from monitoring to rollouts", fact_ids: ["oncall", "staged-rollouts"] },
        { requirement: "Work directly with customers", fact_ids: ["founders", "voxento-role"] },
      ],
      gaps: [
        {
          requirement: "Graders calibrated against human reviewers",
          plan: "I'm building this on this site's own agent right now.",
          open_work_order: "graders-vs-humans",
        },
        {
          requirement: "Production Python",
          plan: "This site's eval harness is in Python, and I'm growing it into a tested service.",
          open_work_order: "production-python",
        },
      ],
      note: "",
    },
  },
};
