export type RunStep = { label: string; detail: string; state?: "done" | "active" | "pending" };

type Props = {
  title: string;
  headingId: string;
  /** Shown beside the title, e.g. "8.7 s". */
  time?: string;
  /** The visitor's words, quoted above the steps. */
  quote?: string;
  steps: RunStep[];
  meta?: { model: string; tokens: number | null; time: string } | null;
  note?: string;
  animate?: boolean;
};

function Check() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A run of the site's agent, drawn as a trace: what it read, what it used, what it checked. */
export function RunTrace({ title, headingId, time, quote, steps, meta, note, animate = false }: Props) {
  return (
    <aside className={animate ? "run run-enter" : "run"} aria-labelledby={headingId}>
      <div className="run-head">
        <h2 id={headingId} className="run-title">
          {title}
        </h2>
        {time && <span className="run-time">{time}</span>}
      </div>
      {quote && <p className="run-quote">{quote}</p>}
      <ol className="run-steps">
        {steps.map((step) => {
          const state = step.state ?? "done";
          return (
            <li key={step.label} className={state === "pending" ? "run-step run-pending" : "run-step"}>
              <span className={state === "done" ? "run-dot" : `run-dot run-dot-${state}`} aria-hidden="true">
                {state === "done" && <Check />}
              </span>
              <div className="run-body">
                <span className="run-label">
                  {step.label}
                  {state !== "done" && <span className="visually-hidden"> ({state === "active" ? "in progress" : "waiting"})</span>}
                </span>
                <span className="run-detail">{step.detail}</span>
              </div>
            </li>
          );
        })}
      </ol>
      {meta && (
        <dl className="run-meta">
          <div>
            <dt>Model</dt>
            <dd>{meta.model}</dd>
          </div>
          <div>
            <dt>Tokens</dt>
            <dd>{meta.tokens === null ? "Not reported" : meta.tokens.toLocaleString("en-US")}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{meta.time}</dd>
          </div>
        </dl>
      )}
      {note && <p className="run-note">{note}</p>}
    </aside>
  );
}
