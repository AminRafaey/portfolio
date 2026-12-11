export type Proof = { label: string; url: string };

/** Something Amin has confirmed. The agent may only claim what is in a fact. */
export type Fact = {
  id: string;
  /** Short name shown next to a line that cites this fact, e.g. "Aladdin's human review step". */
  label: string;
  /** The full claim, written as Amin would say it. */
  text: string;
  /** The closed work order this fact belongs to, if any. */
  workOrder?: string;
  /** Public proof. Leave empty until a link exists. */
  proof?: Proof[];
};

/** A line on the page that must point to at least one fact. */
export type Cited = { text: string; facts: string[] };

export type WorkOrder = {
  id: string;
  title: string;
  org: string;
  stamp: string;
  /** Featured work orders get the full form. Others show as one line. */
  featured: boolean;
  /** One line for the compact list and for the agent's context. */
  summary: string;
  /** Short text for the button under the question, for featured work orders. */
  chip?: string;
  problem?: Cited;
  diagnosis?: Cited;
  ruledOut?: { approach: string; reason: string; facts: string[] }[];
  built?: Cited[];
  result?: Cited;
  signedOff?: { quote: string; name: string; role: string };
  link?: Proof;
  /** How the system works, drawn beside the work order. It stands in for the "Built" lines. */
  flow?: { title: string; steps: FlowStep[]; note?: string; facts: string[] };
  /** A picture above a featured work order that has no flow. Decoration only. */
  visual?: "voice" | "pages";
  /** The card under "Work I've shipped": what was done by hand, what does it now, and one result. */
  card?: { before: string; after: string; result: string; facts: string[] };
  /** The case study's drawing: the work by hand, then the steps that replaced it. */
  redraw?: { before: string[]; after: string[]; facts: string[] };
  /** "Built with" chips in the case study. Each one must be backed by the work order's facts. */
  stack?: string[];
};

/** One box in a flow. An array is boxes side by side, like a branch. */
export type FlowNode = { text: string; tone?: "reject" | "end" };
export type FlowStep = FlowNode | FlowNode[];

/** A senior skill Amin is building in public. It closes when its proof is live. */
export type OpenWorkOrder = {
  id: string;
  skill: string;
  plan: string;
  status: "open" | "closed";
  proof?: Proof[];
};

export type AnswerKind = "problem" | "job_post" | "off_topic";

/**
 * One step of the AI workflow the agent draws for a visitor's problem.
 * label is the few words in the drawing; text says why the step is there; human marks a step where a person decides.
 */
export type WorkflowStep = { label: string; text: string; human: boolean; fact_ids: string[] };

/** What the agent returns, after grounding. */
export type AgentAnswer = {
  kind: AnswerKind;
  restated: string;
  /** What the visitor's team does by hand today, in their own terms. Drawn as the pencil sketch. Not a claim about Amin. */
  manual_steps: string[];
  steps: WorkflowStep[];
  ruled_out: { approach: string; reason: string; fact_ids: string[] }[];
  closest_work_order: string;
  set_aside: { work_order: string; reason: string }[];
  matches: { requirement: string; fact_ids: string[] }[];
  gaps: { requirement: string; plan: string; open_work_order: string }[];
  note: string;
};

export type TraceStep = { label: string; detail: string };

export type Trace = {
  steps: TraceStep[];
  provider: string;
  model: string;
  ms: number;
  tokens: number | null;
  demo: boolean;
  removed: number;
  flagged: boolean;
  fallbackFrom: string[];
};

export type WorkOrderResult =
  | { ok: true; answer: AgentAnswer; fallback: boolean; trace: Trace }
  | { ok: false; code: "invalid" | "rate_limited" | "budget" | "unavailable"; error: string };
