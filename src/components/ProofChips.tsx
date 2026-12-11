import { factsById } from "@/content/facts";
import { workOrdersById } from "@/content/workOrders";
import { caseHref } from "./links";

/** The facts behind a line, as small chips. A fact from a case study opens that case study. */
export function ProofChips({ factIds, label = "Proof" }: { factIds: string[]; label?: string }) {
  const facts = factIds.map((id) => factsById[id]).filter(Boolean);
  if (!facts.length) return null;
  return (
    <p className="proof">
      <span className="proof-label">{label}</span>
      {facts.map((fact) => {
        const order = fact.workOrder ? workOrdersById[fact.workOrder] : undefined;
        if (order?.card) {
          return (
            <a className="proof-chip" key={fact.id} href={caseHref(order.id)}>
              {fact.label}
            </a>
          );
        }
        const url = fact.proof?.[0]?.url;
        return url ? (
          <a className="proof-chip" key={fact.id} href={url}>
            {fact.label}
          </a>
        ) : (
          <span className="proof-chip" key={fact.id}>
            {fact.label}
          </span>
        );
      })}
    </p>
  );
}
