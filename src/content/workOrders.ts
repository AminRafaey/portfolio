import type { WorkOrder } from "@/lib/types";

/**
 * Closed work orders: work that is done and can be proven.
 * Every line cites facts from facts.ts.
 *
 * TODO(Amin): add the numbers and quotes below when you have them.
 * A row without content is hidden, so nothing half-finished shows.
 */
export const workOrders: WorkOrder[] = [
  {
    id: "aladdin",
    title: "Aladdin: lead research for our own sales team",
    org: "TKTURNERS, built and run by me",
    stamp: "Running in production",
    featured: true,
    chip: "Sales ignored many of our leads",
    summary: "AI agents that research, qualify and draft outreach for sales, with rejection rules and a cheap first-pass model.",
    problem: {
      text: "Our sales team got around 200 researched prospects at a time and ignored many of them.",
      facts: ["aladdin-problem"],
    },
    diagnosis: {
      text: "More prospects was the wrong goal. Sales needed fewer, better ones, with a reason for every one we dropped.",
      facts: ["aladdin-problem", "aladdin-rejection-rules"],
    },
    ruledOut: [
      { approach: "Hand sales every prospect we find", reason: "Many went unused.", facts: ["aladdin-problem"] },
      {
        approach: "Send every prospect through OpenAI, Claude and paid enrichment",
        reason: "The cost grew with every prospect.",
        facts: ["aladdin-first-pass-model"],
      },
    ],
    built: [
      {
        text: "Agent pipelines that research companies and contacts, qualify leads and draft emails and call pitches.",
        facts: ["aladdin-pipelines"],
      },
      { text: "Rejection rules that record why each prospect was dropped.", facts: ["aladdin-rejection-rules"] },
      { text: "A small model I trained for a cheap first pass before deep research.", facts: ["aladdin-first-pass-model"] },
      { text: "Schema checks, retries and a human review step before anything goes out.", facts: ["aladdin-reliability"] },
      { text: "LLM evals that score the output.", facts: ["aladdin-evals"] },
    ],
    flow: {
      title: "How it works",
      steps: [
        { text: "A small model I trained takes the first pass" },
        { text: "Agents research the company and its contacts" },
        [{ text: "Qualify the lead" }, { text: "Or reject it, with the reason recorded", tone: "reject" }],
        { text: "Draft emails and call pitches" },
        { text: "Schema checks, retries and human review" },
        { text: "Sent to the sales team", tone: "end" },
      ],
      note: "LLM evals score the output.",
      facts: ["aladdin-first-pass-model", "aladdin-pipelines", "aladdin-rejection-rules", "aladdin-reliability", "aladdin-evals"],
    },
    card: {
      before: "200 prospects, many ignored",
      after: "Agents research and qualify",
      result: "Every rejection has a reason",
      facts: ["aladdin-problem", "aladdin-pipelines", "aladdin-rejection-rules"],
    },
    redraw: {
      before: ["around 200 prospects at a time", "sales ignored many of them"],
      after: [
        "A small model takes the first pass",
        "Agents research and qualify",
        "Rejected? The reason is recorded",
        "Schema checks and human review",
        "Sent to sales",
      ],
      facts: ["aladdin-problem", "aladdin-first-pass-model", "aladdin-pipelines", "aladdin-rejection-rules", "aladdin-reliability"],
    },
    stack: ["AI agents", "A small model I trained", "LLM evals", "Docker sandboxes"],
    // TODO(Amin): result, e.g. { text: "Sales now gets N prospects a day and works most of them. Cost per lead fell from $X to $Y.", facts: [...] }
    // TODO(Amin): signedOff: { quote: "...", name: "...", role: "Sales, TKTURNERS" }
  },
  {
    id: "voxento",
    title: "Voxento: a voice AI guide for US schools",
    org: "Head of Product & Engineering",
    stamp: "Live in US schools",
    featured: true,
    chip: "School staff needed answers fast",
    summary: "A real-time voice AI guide inside an observation and coaching platform for US schools, plus its first district contract.",
    problem: {
      text: "School staff needed quick answers about observations, templates and school workflows.",
      facts: ["voxento-voice-guide"],
    },
    built: [
      {
        text: "A real-time voice AI guide that answers in a live spoken conversation, with fallbacks and retries for when the model fails.",
        facts: ["voxento-voice-guide"],
      },
      {
        text: "Stripe Connect payments, so organizations can collect payments from their own users.",
        facts: ["voxento-payments"],
      },
      { text: "Product direction and technical development, from the data model to rollout with schools.", facts: ["voxento-role"] },
    ],
    result: {
      text: "Our first district contract: a one-year agreement with Cardinal Community School District in Iowa.",
      facts: ["voxento-district"],
    },
    link: { label: "Voxento", url: "https://linkly.link/2m6N5" },
    visual: "voice",
    card: {
      before: "staff digging for answers",
      after: "A voice AI answers out loud",
      result: "First US school district contract",
      facts: ["voxento-voice-guide", "voxento-district"],
    },
    redraw: {
      before: ["looking up observation forms", "searching templates", "asking how a workflow works"],
      after: ["A question, out loud", "Voice AI answers in real time", "Fallbacks and retries if the model fails"],
      facts: ["voxento-voice-guide"],
    },
    stack: ["Real-time voice AI", "Stripe Connect"],
  },
  {
    id: "meetovo",
    title: "Meetovo: AI that builds recruiting funnels",
    org: "Senior Software Engineer, one of the first two engineers",
    stamp: "Shipped",
    featured: true,
    chip: "Every funnel was built by hand",
    summary: "AI generation of recruiting funnels and pages from a prompt, scored by LLM evals, on a platform used by 5,000+ companies.",
    problem: {
      text: "Companies built every recruiting funnel and page by hand.",
      facts: ["meetovo-ai-funnels"],
    },
    built: [
      {
        text: "AI generation that builds funnels and pages from a prompt, with LLM evals scoring what it makes.",
        facts: ["meetovo-ai-funnels"],
      },
      { text: "The drag-and-drop funnel editor it runs in, on Craft.js.", facts: ["meetovo-editor"] },
      {
        text: "NestJS microservices with GraphQL on PostgreSQL, kept stable under load with connection pooling, timeouts and caching.",
        facts: ["meetovo-backend", "meetovo-load"],
      },
    ],
    result: {
      text: "Part of the foundations of a platform now used by 5,000+ companies.",
      facts: ["meetovo-founding"],
    },
    link: { label: "Meetovo", url: "https://linkly.link/2m6MR" },
    visual: "pages",
    card: {
      before: "every funnel built by hand",
      after: "AI builds it from a prompt",
      result: "Used by 5,000+ companies",
      facts: ["meetovo-ai-funnels", "meetovo-founding"],
    },
    redraw: {
      before: ["every recruiting funnel, by hand", "every page, by hand"],
      after: ["A prompt", "AI builds funnel and pages", "LLM evals score it", "Tweaked in the editor"],
      facts: ["meetovo-ai-funnels", "meetovo-editor"],
    },
    stack: ["NestJS", "GraphQL", "PostgreSQL", "Redis", "Craft.js", "Kubernetes on AWS"],
  },
  {
    id: "almohanad",
    title: "Al Mohanad: service management for 110+ branches",
    org: "TKTURNERS",
    stamp: "Shipped",
    featured: false,
    summary: "Tickets, asset tracking, spare parts, technician workflows and ERP integration for a Saudi kitchen equipment company.",
    link: { label: "Al Mohanad", url: "https://linkly.link/2m6Re" },
  },
  {
    id: "sneaqs",
    title: "Sneaqs: operations for a €100K+ a month retailer",
    org: "TKTURNERS",
    stamp: "Shipped",
    featured: false,
    summary: "Inventory across stores and warehouses, thousands of suppliers and real-time Shopify sync.",
    link: { label: "Sneaqs", url: "https://linkly.link/2m6NG" },
  },
  {
    id: "senifone",
    title: "Senifone: onboarding 10,000+ elderly users",
    org: "TKTURNERS",
    stamp: "Shipped",
    featured: false,
    summary: "The customer portal and device setup app behind Senifone's onboarding.",
    link: { label: "Senifone", url: "https://linkly.link/2m6NP" },
  },
  {
    id: "stackcard",
    title: "Stack Digital Card",
    org: "TKTURNERS",
    stamp: "Shipped",
    featured: false,
    summary: "Digital business cards used by Community 1st Credit Union and hundreds of businesses.",
    link: { label: "Stack Digital Card", url: "https://linkly.link/2m6Na" },
  },
];

export const workOrdersById: Record<string, WorkOrder> = Object.fromEntries(workOrders.map((w) => [w.id, w]));
