import type { Fact } from "@/lib/types";

/**
 * Every fact here is something Amin has confirmed.
 * The agent may only claim experience that appears in this list, and every
 * line it writes has to cite fact ids. If a fact stops being true, delete it.
 * Add a proof link as soon as one is public.
 */
export const facts: Fact[] = [
  // Aladdin
  {
    id: "aladdin-problem",
    label: "Aladdin's first version",
    workOrder: "aladdin",
    text: "Aladdin first gave our sales team around 200 researched prospects at a time, and sales ignored many of them.",
  },
  {
    id: "aladdin-pipelines",
    label: "Aladdin's agent pipelines",
    workOrder: "aladdin",
    text: "I built Aladdin's AI agent pipelines, which research companies and contacts, enrich and qualify leads, and draft emails and call pitches.",
  },
  {
    id: "aladdin-rejection-rules",
    label: "Aladdin's rejection rules",
    workOrder: "aladdin",
    text: "I added rejection rules to Aladdin's research agent that record why each prospect was dropped.",
  },
  {
    id: "aladdin-first-pass-model",
    label: "Aladdin's first-pass model",
    workOrder: "aladdin",
    text: "Sending every prospect through OpenAI or Claude and paid enrichment got expensive, so I trained a small model of my own for a cheap first pass before deep research.",
  },
  {
    id: "aladdin-reliability",
    label: "Aladdin's schema checks and human review",
    workOrder: "aladdin",
    text: "Aladdin validates model output against schemas, retries or re-runs failed stages, and has a human review step before anything goes out.",
  },
  {
    id: "aladdin-evals",
    label: "Aladdin's evals",
    workOrder: "aladdin",
    text: "LLM evals score Aladdin's output.",
  },
  {
    id: "aladdin-sandbox",
    label: "Aladdin's sandboxed code runs",
    workOrder: "aladdin",
    text: "Aladdin runs untrusted or AI-generated code in isolated Docker containers and serverless jobs.",
  },

  // Voxento
  {
    id: "voxento-role",
    label: "My role at Voxento",
    workOrder: "voxento",
    text: "At Voxento I'm Head of Product & Engineering: I set product direction, lead technical development and lead sales with the CEO.",
  },
  {
    id: "voxento-voice-guide",
    label: "Voxento's voice AI guide",
    workOrder: "voxento",
    text: "I launched Voxento's real-time voice AI guide, which answers questions about observations, templates and school workflows in a live spoken conversation, with fallbacks and retries for when the model fails.",
  },
  {
    id: "voxento-district",
    label: "Voxento's first district contract",
    workOrder: "voxento",
    text: "I helped sign Voxento's first district contract, a one-year agreement with Cardinal Community School District in Iowa.",
    proof: [{ label: "Cardinal Community School District", url: "https://linkly.link/2m6N9" }],
  },
  {
    id: "voxento-payments",
    label: "Voxento's Stripe Connect payments",
    workOrder: "voxento",
    text: "I designed Voxento's Stripe Connect payments, with direct charges and application fees, so organizations can collect payments from their own users.",
  },

  // Meetovo
  {
    id: "meetovo-founding",
    label: "Meetovo's first two engineers",
    workOrder: "meetovo",
    text: "I was one of the first two engineers at Meetovo, a recruitment platform now used by 5,000+ companies, working across the front end and back end.",
    proof: [{ label: "Meetovo", url: "https://linkly.link/2m6MR" }],
  },
  {
    id: "meetovo-ai-funnels",
    label: "Meetovo's AI funnel generation",
    workOrder: "meetovo",
    text: "I built Meetovo's AI funnel generation, which builds recruiting funnels and pages from a prompt, with LLM evals scoring what it generates.",
  },
  {
    id: "meetovo-editor",
    label: "Meetovo's funnel editor",
    workOrder: "meetovo",
    text: "I built Meetovo's drag-and-drop funnel editor on Craft.js.",
  },
  {
    id: "meetovo-backend",
    label: "Meetovo's backend",
    workOrder: "meetovo",
    text: "At Meetovo I built NestJS microservices with GraphQL on PostgreSQL, with Redis and Bull queues for background jobs, on Kubernetes (AWS EKS).",
  },
  {
    id: "meetovo-load",
    label: "Meetovo under load",
    workOrder: "meetovo",
    text: "I kept Meetovo's multi-tenant platform stable under load with Postgres connection pooling, statement timeouts, streaming large results, rate limiting and caching.",
  },

  // Production engineering
  {
    id: "oncall",
    label: "On call at Meetovo and TKTURNERS",
    text: "I've been on call for production at Meetovo and TKTURNERS: incidents worked through to postmortems, with Sentry, Grafana and Prometheus alerts.",
  },
  {
    id: "staged-rollouts",
    label: "Staged rollouts at Meetovo and TKTURNERS",
    text: "I ship behind feature flags with staged rollouts and quick rollbacks, at Meetovo and TKTURNERS.",
  },
  {
    id: "kubernetes",
    label: "Kubernetes in production",
    text: "I run production on Kubernetes: Google GKE at TKTURNERS and AWS EKS at Meetovo.",
  },

  // Other systems
  {
    id: "almohanad",
    label: "Al Mohanad's service platform",
    workOrder: "almohanad",
    text: "I built a service management platform on PostgreSQL for Al Mohanad, a Saudi commercial kitchen equipment company serving chains across 110+ branches: tickets, asset tracking, spare-parts inventory, technician workflows and ERP integration.",
    proof: [{ label: "Al Mohanad", url: "https://linkly.link/2m6Re" }],
  },
  {
    id: "sneaqs",
    label: "Sneaqs' operations system",
    workOrder: "sneaqs",
    text: "I built the operations system for Sneaqs, a Dutch sneaker retailer doing €100K+ a month: inventory across stores and warehouses, thousands of suppliers and real-time Shopify sync.",
    proof: [{ label: "Sneaqs", url: "https://linkly.link/2m6NG" }],
  },
  {
    id: "senifone",
    label: "Senifone's onboarding app",
    workOrder: "senifone",
    text: "I built the customer portal and device setup app that helped Senifone onboard 10,000+ elderly users.",
    proof: [{ label: "Senifone", url: "https://linkly.link/2m6NP" }],
  },
  {
    id: "stack-card",
    label: "Stack Digital Card",
    workOrder: "stackcard",
    text: "I built Stack Digital Card, a digital business card platform used by Community 1st Credit Union and hundreds of businesses.",
    proof: [{ label: "Stack Digital Card", url: "https://linkly.link/2m6Na" }],
  },
  {
    id: "cafe-zupas",
    label: "Cafe Zupas ordering at TKXEL",
    text: "At TKXEL I was the sole frontend engineer on a team of about 30, owning the ordering system for Cafe Zupas, a US restaurant chain with 70+ locations.",
    proof: [{ label: "Cafe Zupas", url: "https://linkly.link/2m6MY" }],
  },
  {
    id: "integrations",
    label: "Integrations I've shipped",
    text: "I've integrated Shopify, Stripe Connect, Mollie, DHL and QLS shipping, ERP and CRM systems, and Telnyx VoIP.",
  },

  // AI tools and ways of working
  {
    id: "mcp-rag",
    label: "MCP tool calling and RAG",
    text: "I've worked hands-on with MCP tool calling and RAG.",
  },
  {
    id: "ai-coding",
    label: "AI coding tools every day",
    text: "I use Claude Code, OpenAI Codex and Muse every day.",
  },
  {
    id: "workflow-tools",
    label: "Workflow tools",
    text: "I've built workflows in n8n, Zapier, Make and GoHighLevel.",
  },
  {
    id: "tkturners-role",
    label: "CTO at TKTURNERS",
    text: "I'm co-founder and CTO of TKTURNERS, where I lead a small engineering team and own our products and client systems end to end.",
  },
  {
    id: "typescript-stack",
    label: "TypeScript across the stack",
    text: "I ship in TypeScript across the stack: React and Next.js front ends, Node.js and NestJS back ends, on PostgreSQL.",
  },
  {
    id: "experience",
    label: "7+ years building products",
    text: "I have 7+ years of experience building software products from the ground up with founders.",
  },
  {
    id: "founders",
    label: "Working with founders",
    text: "I work directly with founders and business owners to turn their problems into technical plans, then build, ship and scale the systems that solve them.",
  },
  {
    id: "remote-office",
    label: "A dedicated office in Lahore",
    text: "I work from a dedicated office in Lahore, Pakistan, with fixed hours.",
  },
  {
    id: "us-hours",
    label: "US hours from Lahore",
    text: "I work US hours from Lahore: 7 PM to 5 AM Pakistan time, which overlaps the US Eastern working day.",
  },
  {
    id: "time-gaps",
    label: "Time gaps I've worked across",
    text: "I've worked across a 3 to 4 hour gap with Germany and 12 to 13 hours with US clients.",
  },
  {
    id: "async-habits",
    label: "How I work async",
    text: "I post a plan at the start of my day and an update at the end, ship small PRs that merge on their own, write handovers, and record a screen video when text isn't enough.",
  },
  {
    id: "countries",
    label: "Teams I've worked with",
    text: "I've worked with teams in the US, Germany, the Netherlands, Saudi Arabia, Dubai and Brazil.",
  },
  {
    id: "open-source",
    label: "My Craft.js fix",
    text: "I traced a duplicate node ID bug in Craft.js, reported it upstream and opened fixes, and published a patched package so we could ship without waiting.",
    proof: [
      { label: "Craft.js issue", url: "https://github.com/prevwong/craft.js/issues/549" },
      { label: "My npm packages", url: "https://www.npmjs.com/~amin_rafaey" },
    ],
  },
  {
    id: "education",
    label: "BSc Computer Science",
    text: "I have a BSc in Computer Science from COMSATS University Islamabad, Lahore Campus.",
  },
];

export const factsById: Record<string, Fact> = Object.fromEntries(facts.map((f) => [f.id, f]));
