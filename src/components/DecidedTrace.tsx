import type { Trace } from "@/lib/types";
import { RunTrace } from "./RunTrace";

/** How the answer was made: what the agent read, used and checked, with real timing and tokens when a model answered. */
export function DecidedTrace({ trace }: { trace: Trace | { steps: Trace["steps"] } }) {
  if (!("provider" in trace)) {
    return <RunTrace title="How this was drawn" headingId="trace-h" steps={trace.steps} />;
  }
  const took = trace.steps.find((s) => s.label === "Took")?.detail;
  const steps = trace.steps.filter((s) => s.label !== "Took");
  const time = `${(trace.ms / 1000).toFixed(1)} s`;
  if (trace.demo) {
    return <RunTrace title="How this was drawn" headingId="trace-h" steps={steps} note={took} />;
  }
  return (
    <RunTrace
      title="How this was drawn"
      headingId="trace-h"
      time={time}
      steps={steps}
      meta={{ model: trace.model, tokens: trace.tokens, time }}
      note={trace.fallbackFrom.length ? took : undefined}
    />
  );
}
