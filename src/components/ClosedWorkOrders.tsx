import { factsById } from "@/content/facts";
import { workOrders } from "@/content/workOrders";
import type { Proof, WorkOrder } from "@/lib/types";

type Numbered = Proof & { n: number };

/** Numbers each public proof once per work order, in the order it first appears. */
function proofNumbering(order: WorkOrder) {
  const all: Numbered[] = [];
  const byUrl = new Map<string, number>();
  const refs = (factIds: string[]) => {
    const nums: number[] = [];
    const fresh: Numbered[] = [];
    for (const id of factIds) {
      for (const proof of factsById[id]?.proof ?? []) {
        let n = byUrl.get(proof.url);
        if (n === undefined) {
          n = all.length + 1;
          byUrl.set(proof.url, n);
          const numbered = { ...proof, n };
          all.push(numbered);
          fresh.push(numbered);
        }
        if (!nums.includes(n)) nums.push(n);
      }
    }
    return { nums, fresh };
  };
  return { refs, has: (url: string) => byUrl.has(url) };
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

function ProofColumn({ orderId, proofs }: { orderId: string; proofs: Numbered[] }) {
  return (
    <div className="row-proof">
      {proofs.map((p) => (
        <div key={p.n} id={`${orderId}-p${p.n}`}>
          <span className="proof-num">{p.n}</span>
          <a href={p.url}>{p.label}</a>
        </div>
      ))}
    </div>
  );
}

function FeaturedOrder({ order, open }: { order: WorkOrder; open: boolean }) {
  const { refs, has } = proofNumbering(order);
  const problem = order.problem ? refs(order.problem.facts) : null;
  const diagnosis = order.diagnosis ? refs(order.diagnosis.facts) : null;
  const ruled = order.ruledOut ? refs(order.ruledOut.flatMap((r) => r.facts)) : null;
  const built = order.built?.map((b) => ({ ...b, ...refs(b.facts) }));
  const result = order.result ? refs(order.result.facts) : null;
  const showLink = order.link && !has(order.link.url);

  return (
    <details className="order" id={`wo-${order.id}`} open={open}>
      <summary className="order-head">
        <h3 className="order-title">{order.title}</h3>
        <span className="order-org">{order.org}</span>
        <span className="order-meta">
          <span className="stamp">{order.stamp}</span>
          <span className="toggle no-print" aria-hidden="true" />
        </span>
      </summary>

      {order.problem && problem && (
        <div className="row">
          <div className="row-label">Problem</div>
          <p className="row-body">
            {order.problem.text}
            <Refs orderId={order.id} nums={problem.nums} />
          </p>
          <ProofColumn orderId={order.id} proofs={problem.fresh} />
        </div>
      )}

      {order.diagnosis && diagnosis && (
        <div className="row">
          <div className="row-label">Diagnosis</div>
          <p className="row-body">
            {order.diagnosis.text}
            <Refs orderId={order.id} nums={diagnosis.nums} />
          </p>
          <ProofColumn orderId={order.id} proofs={diagnosis.fresh} />
        </div>
      )}

      {order.ruledOut && order.ruledOut.length > 0 && ruled && (
        <div className="row">
          <div className="row-label">Ruled out</div>
          <div className="row-body">
            {order.ruledOut.map((r) => (
              <div className="ruled" key={r.approach}>
                <s className="struck">{r.approach}</s>
                <span className="reason">{r.reason}</span>
              </div>
            ))}
          </div>
          <ProofColumn orderId={order.id} proofs={ruled.fresh} />
        </div>
      )}

      {built && built.length > 0 && (
        <div className="row">
          <div className="row-label">Built</div>
          <p className="row-body">
            {built.map((b, i) => (
              <span key={i}>
                {b.text}
                <Refs orderId={order.id} nums={b.nums} />
                {i < built.length - 1 ? " " : ""}
              </span>
            ))}
          </p>
          <ProofColumn orderId={order.id} proofs={built.flatMap((b) => b.fresh)} />
        </div>
      )}

      {order.result && result && (
        <div className="row">
          <div className="row-label">Result</div>
          <p className="row-body">
            {order.result.text}
            <Refs orderId={order.id} nums={result.nums} />
          </p>
          <ProofColumn orderId={order.id} proofs={result.fresh} />
        </div>
      )}

      {order.signedOff && (
        <div className="row">
          <div className="row-label">Signed off</div>
          <blockquote className="row-body quote">
            {order.signedOff.quote}
            <span className="quote-by">
              {order.signedOff.name}, {order.signedOff.role}
            </span>
          </blockquote>
        </div>
      )}

      {showLink && order.link && (
        <div className="row">
          <div className="row-label">See it</div>
          <p className="row-body">
            <a href={order.link.url}>{order.link.label}</a>
          </p>
        </div>
      )}
    </details>
  );
}

export function ClosedWorkOrders() {
  const featured = workOrders.filter((w) => w.featured);
  const others = workOrders.filter((w) => !w.featured);

  return (
    <section id="work-orders" className="section no-print" aria-labelledby="wo-h">
      <div className="section-head">
        <h2 id="wo-h" className="h2">
          Closed work orders
        </h2>
        <p className="section-note">Work that&apos;s done. Proof is linked in the margin where it&apos;s public.</p>
      </div>

      {featured.map((order, i) => (
        <FeaturedOrder key={order.id} order={order} open={i === 0} />
      ))}

      {others.length > 0 && (
        <div className="others" aria-labelledby="others-h">
          <h3 id="others-h" className="visually-hidden">
            Other systems I&apos;ve built
          </h3>
          {others.map((o) => (
            <div className="others-row" key={o.id} id={`wo-${o.id}`}>
              <span className="others-title">{o.title}</span>
              <p className="others-summary">{o.summary}</p>
              {o.link && (
                <a className="others-link" href={o.link.url}>
                  {o.link.label}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
