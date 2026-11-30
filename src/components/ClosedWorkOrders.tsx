import type { ReactNode } from "react";
import { factsById } from "@/content/facts";
import { workOrders } from "@/content/workOrders";
import type { FlowNode, Proof, WorkOrder } from "@/lib/types";

type Numbered = Proof & { n: number };

/** Numbers each public proof once per work order, in the order it first appears. */
function proofNumbering() {
  const all: Numbered[] = [];
  const byUrl = new Map<string, number>();
  const refs = (factIds: string[]) => {
    const nums: number[] = [];
    for (const id of factIds) {
      for (const proof of factsById[id]?.proof ?? []) {
        let n = byUrl.get(proof.url);
        if (n === undefined) {
          n = all.length + 1;
          byUrl.set(proof.url, n);
          all.push({ ...proof, n });
        }
        if (!nums.includes(n)) nums.push(n);
      }
    }
    return nums;
  };
  return { refs, all, has: (url: string) => byUrl.has(url) };
}

function Refs({ orderId, nums }: { orderId: string; nums: number[] }) {
  return (
    <>
      {nums.map((n) => (
        <a key={n} className="ref" href={`#${orderId}-p${n}`} aria-label={`Proof ${n}`}>
          {n}
        </a>
      ))}
    </>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="case-row">
      <dt className="case-label">{label}</dt>
      <dd className="case-value">{children}</dd>
    </div>
  );
}

function CitedText({ orderId, text, nums }: { orderId: string; text: string; nums: number[] }) {
  return (
    <>
      {text}
      <Refs orderId={orderId} nums={nums} />
    </>
  );
}

function BuiltLines({ orderId, lines }: { orderId: string; lines: { text: string; nums: number[] }[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <span key={i}>
          <CitedText orderId={orderId} text={line.text} nums={line.nums} />
          {i < lines.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

/** The closing rows every work order can have: result, sign-off and a public link. */
function ClosingRows({ order, resultNums, showLink }: { order: WorkOrder; resultNums: number[]; showLink: boolean }) {
  return (
    <>
      {order.result && (
        <Row label="Result">
          <CitedText orderId={order.id} text={order.result.text} nums={resultNums} />
        </Row>
      )}
      {order.signedOff && (
        <Row label="Signed off">
          <blockquote className="quote">
            {order.signedOff.quote}
            <span className="quote-by">
              {order.signedOff.name}, {order.signedOff.role}
            </span>
          </blockquote>
        </Row>
      )}
      {order.link && showLink && (
        <Row label="See it">
          <a href={order.link.url}>{order.link.label}</a>
        </Row>
      )}
    </>
  );
}

function ProofList({ order, proofs }: { order: WorkOrder; proofs: Numbered[] }) {
  if (!proofs.length) return null;
  return (
    <div className="case-proofs">
      {proofs.map((p) => (
        <span key={p.n} id={`${order.id}-p${p.n}`}>
          <span className="proof-num">{p.n}</span>
          <a href={p.url}>{p.label}</a>
        </span>
      ))}
    </div>
  );
}

function Status({ order }: { order: WorkOrder }) {
  const live = /^(Running|Live)/.test(order.stamp);
  return <span className={live ? "status status-live" : "status"}>{order.stamp}</span>;
}

function nodeClass(node: FlowNode) {
  return node.tone ? `flow-node flow-node-${node.tone}` : "flow-node";
}

function Flow({ flow }: { flow: NonNullable<WorkOrder["flow"]> }) {
  return (
    <div className="case-aside">
      <h4 className="flow-title">{flow.title}</h4>
      <ol className="flow">
        {flow.steps.map((step, i) => (
          <li className="flow-step" key={i}>
            {Array.isArray(step) ? (
              <div className="flow-split">
                {step.map((node) => (
                  <div className={nodeClass(node)} key={node.text}>
                    {node.text}
                  </div>
                ))}
              </div>
            ) : (
              <div className={nodeClass(step)}>{step.text}</div>
            )}
          </li>
        ))}
      </ol>
      {flow.note && <p className="flow-note">{flow.note}</p>}
    </div>
  );
}

const WAVE = [14, 24, 38, 56, 42, 28, 18, 32, 52, 70, 60, 40, 24, 16, 28, 46, 64, 78, 62, 42, 26, 18, 30, 48, 60, 44, 30, 20, 14, 24, 36, 26, 16, 10];

function Visual({ kind }: { kind: NonNullable<WorkOrder["visual"]> }) {
  if (kind === "voice") {
    return (
      <div className="case-visual" aria-hidden="true">
        {WAVE.map((height, i) => (
          <span key={i} className={i >= 22 ? "wave-bar wave-bar-quiet" : "wave-bar"} style={{ height }} />
        ))}
      </div>
    );
  }
  return (
    <div className="case-visual" aria-hidden="true">
      <div className="pages">
        <div className="pages-prompt">
          <span className="pages-prompt-label">Prompt</span>
          <span className="skel" style={{ width: "100%" }} />
          <span className="skel" style={{ width: "80%" }} />
          <span className="skel" style={{ width: "60%" }} />
        </div>
        <span className="pages-link" />
        <div className="pages-set">
          <div className="page-thumb">
            <span className="page-hero" />
            <span className="skel" />
            <span className="skel" style={{ width: "70%" }} />
            <span className="page-cta" />
          </div>
          <div className="page-thumb">
            <span className="skel" />
            <span className="page-block" />
            <span className="page-block" />
            <span className="page-cta" />
          </div>
          <div className="page-thumb">
            <span className="skel" />
            <span className="skel" style={{ width: "60%" }} />
            <span className="page-block" style={{ height: 26 }} />
            <span className="page-cta" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** A work order with a flow: everything open, the flow beside it. */
function WideOrder({ order }: { order: WorkOrder & { flow: NonNullable<WorkOrder["flow"]> } }) {
  const numbering = proofNumbering();
  const headingId = `wo-${order.id}-h`;
  const problemNums = order.problem ? numbering.refs(order.problem.facts) : [];
  const diagnosisNums = order.diagnosis ? numbering.refs(order.diagnosis.facts) : [];
  const ruled = (order.ruledOut ?? []).map((r) => ({ ...r, nums: numbering.refs(r.facts) }));
  const resultNums = order.result ? numbering.refs(order.result.facts) : [];
  // The flow stands in for the "Built" lines, so their proofs still get numbers.
  numbering.refs(order.flow.facts);
  const showLink = Boolean(order.link && !numbering.has(order.link.url));
  const proofs = [...numbering.all];

  return (
    <article className="case case-wide" id={`wo-${order.id}`} aria-labelledby={headingId}>
      <div className="case-body">
        <div className="case-meta">
          <Status order={order} />
          <span className="case-org">{order.org}</span>
        </div>
        <h3 className="case-title" id={headingId}>
          {order.title}
        </h3>
        <dl className="case-rows">
          {order.problem && (
            <Row label="Problem">
              <CitedText orderId={order.id} text={order.problem.text} nums={problemNums} />
            </Row>
          )}
          {order.diagnosis && (
            <Row label="Diagnosis">
              <CitedText orderId={order.id} text={order.diagnosis.text} nums={diagnosisNums} />
            </Row>
          )}
          {ruled.length > 0 && (
            <Row label="Ruled out">
              <span className="ruled-list">
                {ruled.map((r) => (
                  <span className="ruled" key={r.approach}>
                    <s className="struck">{r.approach}</s>
                    <span className="reason">
                      {r.reason}
                      <Refs orderId={order.id} nums={r.nums} />
                    </span>
                  </span>
                ))}
              </span>
            </Row>
          )}
          <ClosingRows order={order} resultNums={resultNums} showLink={showLink} />
        </dl>
        <ProofList order={order} proofs={proofs} />
      </div>
      <Flow flow={order.flow} />
    </article>
  );
}

/** A work order with a picture on top: problem and first build line, the rest behind a toggle. */
function HalfOrder({ order }: { order: WorkOrder }) {
  const numbering = proofNumbering();
  const headingId = `wo-${order.id}-h`;
  const problemNums = order.problem ? numbering.refs(order.problem.facts) : [];
  const built = (order.built ?? []).map((b) => ({ text: b.text, nums: numbering.refs(b.facts) }));
  const [first, ...rest] = built;
  const resultNums = order.result ? numbering.refs(order.result.facts) : [];
  const showLink = Boolean(order.link && !numbering.has(order.link.url));
  const proofs = [...numbering.all];
  const hasMore = rest.length > 0 || Boolean(order.result || order.signedOff || showLink);

  return (
    <article className="case" id={`wo-${order.id}`} aria-labelledby={headingId}>
      {order.visual && <Visual kind={order.visual} />}
      <div className="case-half-body">
        <div className="case-meta">
          <Status order={order} />
          <span className="case-org">{order.org}</span>
        </div>
        <h3 className="case-half-title" id={headingId}>
          {order.title}
        </h3>
        <dl className="case-rows">
          {order.problem && (
            <Row label="Problem">
              <CitedText orderId={order.id} text={order.problem.text} nums={problemNums} />
            </Row>
          )}
          {first && (
            <Row label="Built">
              <CitedText orderId={order.id} text={first.text} nums={first.nums} />
            </Row>
          )}
        </dl>
        {hasMore && (
          <details className="case-more">
            <summary>
              <span className="more-open">Open the full work order</span>
              <span className="more-close">Close</span>
            </summary>
            <dl className="case-rows">
              {rest.length > 0 && (
                <Row label="Also built">
                  <BuiltLines orderId={order.id} lines={rest} />
                </Row>
              )}
              <ClosingRows order={order} resultNums={resultNums} showLink={showLink} />
            </dl>
            <ProofList order={order} proofs={proofs} />
          </details>
        )}
      </div>
    </article>
  );
}

export function ClosedWorkOrders() {
  const featured = workOrders.filter((w) => w.featured);
  const wide = featured.filter((w): w is WorkOrder & { flow: NonNullable<WorkOrder["flow"]> } => Boolean(w.flow));
  const half = featured.filter((w) => !w.flow);
  const others = workOrders.filter((w) => !w.featured);

  return (
    <section id="work-orders" className="section no-print" aria-labelledby="wo-h">
      <div className="section-head">
        <h2 id="wo-h" className="h2">
          Closed work orders
        </h2>
        <p className="section-note">Work that&apos;s done. Proof is linked where it&apos;s public.</p>
      </div>

      {wide.map((order) => (
        <WideOrder key={order.id} order={order} />
      ))}

      {half.length > 0 && (
        <div className="case-pair">
          {half.map((order) => (
            <HalfOrder key={order.id} order={order} />
          ))}
        </div>
      )}

      {others.length > 0 && (
        <div className="others">
          <h3 className="others-title">Other systems I&apos;ve built</h3>
          <div className="others-grid">
            {others.map((o) => (
              <div className="others-item" key={o.id} id={`wo-${o.id}`}>
                {o.link ? (
                  <a className="others-name" href={o.link.url}>
                    {o.title}
                  </a>
                ) : (
                  <span className="others-name">{o.title}</span>
                )}
                <p className="others-summary">{o.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
