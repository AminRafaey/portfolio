import { openWorkOrdersById } from "@/content/openWorkOrders";
import { workOrdersById } from "@/content/workOrders";
import type { AgentAnswer } from "@/lib/types";
import { shortName } from "@/lib/trace";
import { Icon } from "./icons";
import { caseHref } from "./links";
import { ProofChips } from "./ProofChips";

/** The answer to a job post: where I match, with proof, and where I'm still building, with a plan. */
export function JobPostView({ answer, headingLevel = 2 }: { answer: AgentAnswer; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const closest = workOrdersById[answer.closest_work_order];
  return (
    <div className="job">
      <section aria-labelledby="match-h">
        <H id="match-h" className="job-h">
          Where I match
        </H>
        <ul className="job-list">
          {answer.matches.map((m, i) => (
            <li className="job-item" key={i}>
              <span className="job-mark" aria-hidden="true">
                <Icon name="check" size={16} />
              </span>
              <div className="job-body">
                <p className="job-text">{m.requirement}</p>
                <ProofChips factIds={m.fact_ids} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      {answer.gaps.length > 0 && (
        <section aria-labelledby="gap-h">
          <H id="gap-h" className="job-h">
            Where I&apos;m still building
          </H>
          <ul className="job-list">
            {answer.gaps.map((g, i) => {
              const open = openWorkOrdersById[g.open_work_order];
              return (
                <li className="job-item job-gap" key={i}>
                  <span className="job-mark job-mark-open" aria-hidden="true" />
                  <div className="job-body">
                    <p className="job-text">{g.requirement}</p>
                    <p className="job-plan">{g.plan}</p>
                    {open && <p className="job-open">Building now: {open.skill}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {closest?.card && (
        <a className="rd-chip" href={caseHref(closest.id)}>
          Closest proof: {shortName(closest.id)}
        </a>
      )}
    </div>
  );
}
