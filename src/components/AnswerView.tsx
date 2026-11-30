"use client";

import { useState, type Ref } from "react";
import { factsById } from "@/content/facts";
import { openWorkOrdersById } from "@/content/openWorkOrders";
import { workOrdersById } from "@/content/workOrders";
import type { AgentAnswer, Trace } from "@/lib/types";
import { bookingHref, emailWorkOrderHref, externalProps, openWorkOrder } from "./links";
import { RunTrace } from "./RunTrace";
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

function ProofChips({ factIds, label = "Proof" }: { factIds: string[]; label?: string }) {
  const facts = factIds.map((id) => factsById[id]).filter(Boolean);
  if (!facts.length) return null;
  return (
    <div className="proof">
      <span className="proof-label">{label}</span>
      {facts.map((fact) => {
        if (fact.workOrder) {
          return (
            <a
              className="proof-chip"
              key={fact.id}
              href={`#wo-${fact.workOrder}`}
              onClick={() => openWorkOrder(fact.workOrder!)}
            >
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
    </div>
  );
}

function ClosestOrder({ id }: { id: string }) {
  const order = workOrdersById[id];
  if (!order) return null;
  const built = order.built?.slice(0, 2).map((b) => b.text).join(" ") || order.summary;
  const live = /^(Running|Live)/.test(order.stamp);
  return (
    <article className="closest" aria-labelledby={`closest-${id}`}>
      <div className="case-meta">
        <span className={live ? "status status-live" : "status"}>{order.stamp}</span>
        <span className="case-org">{order.org}</span>
      </div>
      <h3 className="closest-title" id={`closest-${id}`}>
        {order.title}
      </h3>
      <p className="closest-text">
        {order.problem ? `${order.problem.text} ` : ""}
        {built}
      </p>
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
        <h2 id="start-h" className="answer-h" ref={headingRef} tabIndex={-1}>
          Where I&apos;d start
        </h2>
        <ol className="cards">
          {answer.steps.map((step, i) => (
            <li className="card" key={i}>
              <span className="card-num" aria-hidden="true">
                {i + 1}
              </span>
              <div className="card-body">
                <p className="card-text">{step.text}</p>
                <ProofChips factIds={step.fact_ids} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      {answer.ruled_out.length > 0 && (
        <section className="answer-block" aria-labelledby="out-h">
          <h2 id="out-h" className="answer-h">
            What I&apos;d rule out first
          </h2>
          <div className="ruled-panel">
            {answer.ruled_out.map((r, i) => (
              <div className="ruled-item" key={i}>
                <s className="struck">{r.approach}</s>
                <span className="reason">{r.reason}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {answer.closest_work_order !== "none" && (
        <section className="answer-block" aria-labelledby="close-h">
          <h2 id="close-h" className="answer-h">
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
        <h2 id="match-h" className="answer-h" ref={headingRef} tabIndex={-1}>
          Where I match
        </h2>
        <ul className="cards">
          {answer.matches.map((m, i) => (
            <li className="card" key={i}>
              <span className="card-num" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 14 14">
                  <path d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <div className="card-body">
                <p className="card-text">{m.requirement}</p>
                <ProofChips factIds={m.fact_ids} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      {answer.gaps.length > 0 && (
        <section className="answer-block" aria-labelledby="gap-h">
          <h2 id="gap-h" className="answer-h">
            Where I&apos;m still building
          </h2>
          <ul className="cards">
            {answer.gaps.map((g, i) => {
              const open = openWorkOrdersById[g.open_work_order];
              return (
                <li className="card" key={i}>
                  <span className="card-num card-num-open" aria-hidden="true" />
                  <div className="card-body">
                    <p className="card-text">{g.requirement}</p>
                    <p className="card-plan">{g.plan}</p>
                    {open && (
                      <div className="proof">
                        <span className="proof-label">Open work order</span>
                        <a className="proof-chip" href={`#owo-${open.id}`}>
                          {open.skill}
                        </a>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {answer.closest_work_order !== "none" && (
        <section className="answer-block" aria-labelledby="close-h">
          <h2 id="close-h" className="answer-h">
            Closest proof
          </h2>
          <ClosestOrder id={answer.closest_work_order} />
        </section>
      )}
    </>
  );
}

/** The trace beside the answer: real timing and tokens when a model answered. */
function DecidedTrace({ trace }: { trace: Props["trace"] }) {
  if (!("provider" in trace)) {
    return <RunTrace title="How this page decided" headingId="trace-h" steps={trace.steps} />;
  }
  const took = trace.steps.find((s) => s.label === "Took")?.detail;
  const steps = trace.steps.filter((s) => s.label !== "Took");
  const time = `${(trace.ms / 1000).toFixed(1)} s`;
  if (trace.demo) {
    return <RunTrace title="How this page decided" headingId="trace-h" steps={steps} note={took} />;
  }
  return (
    <RunTrace
      title="How this page decided"
      headingId="trace-h"
      time={time}
      steps={steps}
      meta={{ model: trace.model, tokens: trace.tokens, time }}
      note={trace.fallbackFrom.length ? took : undefined}
    />
  );
}

export function AnswerView({ answer, fallback, trace, problem, workOrderNumber, headingRef, animate = true }: Props) {
  const [showForm, setShowForm] = useState(fallback);
  const shortProblem = problem.length > 280 ? `${problem.slice(0, 277).trimEnd()}...` : problem;
  const booking = bookingHref(workOrderNumber, problem);

  let main: React.ReactNode;
  if (answer.kind === "off_topic") {
    main = (
      <section className="answer-block" aria-labelledby="note-h">
        <h2 id="note-h" className="answer-h" ref={headingRef} tabIndex={-1}>
          Let&apos;s try a real one
        </h2>
        <p className="fallback-note">{answer.note || "Tell me about something your team still does by hand."}</p>
      </section>
    );
  } else if (fallback) {
    main = (
      <section className="answer-block" aria-labelledby="note-h">
        <h2 id="note-h" className="answer-h" ref={headingRef} tabIndex={-1}>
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
            <a className="btn btn-primary btn-block" href={booking} {...externalProps(booking)}>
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

        <DecidedTrace trace={trace} />
      </div>
    </div>
  );
}
