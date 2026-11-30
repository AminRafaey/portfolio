"use client";

import { useState, type Ref } from "react";
import { factsById } from "@/content/facts";
import { openWorkOrdersById } from "@/content/openWorkOrders";
import { workOrdersById } from "@/content/workOrders";
import type { AgentAnswer, Trace } from "@/lib/types";
import { bookingHref, emailWorkOrderHref, externalProps, openWorkOrder } from "./links";
import { VideoReplyForm } from "./VideoReplyForm";

type Props = {
  answer: AgentAnswer;
  fallback: boolean;
  trace: Trace | { steps: Trace["steps"] };
  problem: string;
  workOrderNumber: string;
  headingRef?: Ref<HTMLHeadingElement>;
  animate?: boolean;
};

function ProofLine({ factIds }: { factIds: string[] }) {
  return (
    <p className="step-proof">
      Proof:{" "}
      {factIds.map((id, i) => {
        const fact = factsById[id];
        if (!fact) return null;
        const sep = i < factIds.length - 1 ? ", " : "";
        if (fact.workOrder) {
          return (
            <span key={id}>
              <a href={`#wo-${fact.workOrder}`} onClick={() => openWorkOrder(fact.workOrder!)}>
                {fact.label}
              </a>
              {sep}
            </span>
          );
        }
        const url = fact.proof?.[0]?.url;
        return (
          <span key={id}>
            {url ? <a href={url}>{fact.label}</a> : fact.label}
            {sep}
          </span>
        );
      })}
    </p>
  );
}

function ClosestOrder({ id }: { id: string }) {
  const order = workOrdersById[id];
  if (!order) return null;
  const built = order.built?.slice(0, 2).map((b) => b.text).join(" ") || order.summary;
  return (
    <article className="order" aria-labelledby={`closest-${id}`}>
      <div className="order-head order-head-static">
        <h3 className="order-title" id={`closest-${id}`}>
          {order.title}
        </h3>
        <span className="order-org">{order.org}</span>
        <span className="order-meta">
          <span className="stamp">{order.stamp}</span>
        </span>
      </div>
      {order.problem && (
        <div className="row">
          <div className="row-label">Problem</div>
          <p className="row-body">{order.problem.text}</p>
        </div>
      )}
      <div className="row">
        <div className="row-label">Built</div>
        <p className="row-body">{built}</p>
      </div>
      <a className="text-link" href={`#wo-${id}`} onClick={() => openWorkOrder(id)}>
        Open the full work order
      </a>
    </article>
  );
}

function ProblemAnswer({ answer, headingRef }: { answer: AgentAnswer; headingRef?: Ref<HTMLHeadingElement> }) {
  return (
    <>
      <section className="answer-block" aria-labelledby="start-h">
        <h2 id="start-h" className="h2" ref={headingRef} tabIndex={-1}>
          Where I&apos;d start
        </h2>
        <ol className="steps">
          {answer.steps.map((step, i) => (
            <li className="step" key={i}>
              <span className="step-num" aria-hidden="true">
                {i + 1}
              </span>
              <div className="step-body">
                <p className="step-text">{step.text}</p>
                <ProofLine factIds={step.fact_ids} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      {answer.ruled_out.length > 0 && (
        <section className="answer-block" aria-labelledby="out-h">
          <h2 id="out-h" className="h2">
            What I&apos;d rule out first
          </h2>
          <div className="answer-rows">
            {answer.ruled_out.map((r, i) => (
              <div className="row" key={i}>
                <div className="ruled">
                  <s className="struck">{r.approach}</s>
                  <span className="reason">{r.reason}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {answer.closest_work_order !== "none" && (
        <section className="answer-block" aria-labelledby="close-h">
          <h2 id="close-h" className="h2">
            Closest job I&apos;ve closed
          </h2>
          <ClosestOrder id={answer.closest_work_order} />
        </section>
      )}
    </>
  );
}

function JobPostAnswer({ answer, headingRef }: { answer: AgentAnswer; headingRef?: Ref<HTMLHeadingElement> }) {
  return (
    <>
      <section className="answer-block" aria-labelledby="match-h">
        <h2 id="match-h" className="h2" ref={headingRef} tabIndex={-1}>
          Where I match
        </h2>
        <ul className="steps">
          {answer.matches.map((m, i) => (
            <li className="step" key={i}>
              <div className="step-body">
                <p className="step-text">{m.requirement}</p>
                <ProofLine factIds={m.fact_ids} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      {answer.gaps.length > 0 && (
        <section className="answer-block" aria-labelledby="gap-h">
          <h2 id="gap-h" className="h2">
            Where I&apos;m still building
          </h2>
          <div className="answer-rows">
            {answer.gaps.map((g, i) => {
              const open = openWorkOrdersById[g.open_work_order];
              return (
                <div className="row" key={i}>
                  <div className="row-label">{g.requirement}</div>
                  <div className="row-body">
                    {g.plan}
                    {open && (
                      <p className="step-proof">
                        Open work order: <a href={`#owo-${open.id}`}>{open.skill}</a>
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {answer.closest_work_order !== "none" && (
        <section className="answer-block" aria-labelledby="close-h">
          <h2 id="close-h" className="h2">
            Closest proof
          </h2>
          <ClosestOrder id={answer.closest_work_order} />
        </section>
      )}
    </>
  );
}

export function AnswerView({ answer, fallback, trace, problem, workOrderNumber, headingRef, animate = true }: Props) {
  const [showForm, setShowForm] = useState(fallback);
  const shortProblem = problem.length > 280 ? `${problem.slice(0, 277).trimEnd()}...` : problem;

  let main: React.ReactNode;
  if (answer.kind === "off_topic") {
    main = (
      <section className="answer-block" aria-labelledby="note-h">
        <h2 id="note-h" className="h2" ref={headingRef} tabIndex={-1}>
          Let&apos;s try a real one
        </h2>
        <p className="fallback-note">{answer.note || "Tell me about something your team still does by hand."}</p>
      </section>
    );
  } else if (fallback) {
    main = (
      <section className="answer-block" aria-labelledby="note-h">
        <h2 id="note-h" className="h2" ref={headingRef} tabIndex={-1}>
          I&apos;d rather answer this one myself
        </h2>
        <p className="fallback-note">
          {answer.note || "I couldn't back enough of an answer with proof, so I'll reply to you myself."} Send me
          your work order and I&apos;ll record you a 2-minute video reply within one working day.
        </p>
      </section>
    );
  } else if (answer.kind === "job_post") {
    main = <JobPostAnswer answer={answer} headingRef={headingRef} />;
  } else {
    main = <ProblemAnswer answer={answer} headingRef={headingRef} />;
  }

  return (
    <div className={animate ? "answer answer-enter" : "answer"}>
      <div className="answer-main" aria-live="polite">
        {main}
      </div>

      <div className="answer-side">
        <aside className="copy" aria-labelledby="copy-h">
          <div className="copy-head">
            <h2 id="copy-h" className="copy-title">
              Your copy
            </h2>
            <span className="copy-number">Work order {workOrderNumber}</span>
          </div>
          <p className="copy-text">{shortProblem}</p>
          <div className="copy-actions">
            <a
              className="btn btn-primary btn-block"
              href={bookingHref(workOrderNumber, problem)}
              {...externalProps(bookingHref(workOrderNumber, problem))}
            >
              Book 20 minutes
            </a>
            {showForm ? (
              <VideoReplyForm workOrderNumber={workOrderNumber} problem={problem} />
            ) : (
              <button className="btn btn-secondary btn-block" type="button" onClick={() => setShowForm(true)}>
                Get a 2-minute video reply
              </button>
            )}
          </div>
          <p className="copy-small">I record it myself and send it within one working day.</p>
          <div className="copy-links no-print">
            <button className="text-link" type="button" onClick={() => window.print()}>
              Print your copy
            </button>
            <a className="text-link" href={emailWorkOrderHref(workOrderNumber, problem)}>
              Email me this work order
            </a>
          </div>
        </aside>

        <details className="trace" open>
          <summary className="trace-summary">How this page decided</summary>
          <dl className="trace-list">
            {trace.steps.map((step) => (
              <div key={step.label} style={{ display: "contents" }}>
                <dt className="trace-term">{step.label}</dt>
                <dd className="trace-detail">{step.detail}</dd>
              </div>
            ))}
          </dl>
        </details>
      </div>
    </div>
  );
}
