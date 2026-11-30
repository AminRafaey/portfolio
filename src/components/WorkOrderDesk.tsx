"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { exampleProblem } from "@/content/profile";
import { sampleRun } from "@/content/sampleRun";
import { workOrders } from "@/content/workOrders";
import type { WorkOrderResult } from "@/lib/types";
import { AnswerView } from "./AnswerView";
import { openWorkOrder } from "./links";
import { RunTrace } from "./RunTrace";

type Answered = Extract<WorkOrderResult, { ok: true }>;

function CheckMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path d="M2.5 7.5l3 3 6-7" fill="none" stroke="#2b4bee" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

export function WorkOrderDesk() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Answered | null>(null);
  const [submitted, setSubmitted] = useState("");
  const [number, setNumber] = useState("----");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let value: string | null = null;
    try {
      value = window.sessionStorage.getItem("work-order-number");
    } catch {}
    if (!value) {
      value = String(1000 + Math.floor(Math.random() * 9000));
      try {
        window.sessionStorage.setItem("work-order-number", value);
      } catch {}
    }
    setNumber(value);
  }, []);

  useEffect(() => {
    if (result) headingRef.current?.focus();
  }, [result]);

  useEffect(() => {
    if (!loading) return;
    const started = Date.now();
    const id = window.setInterval(() => setElapsed(Date.now() - started), 100);
    return () => window.clearInterval(id);
  }, [loading]);

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (loading) return;
    const value = text.trim() || exampleProblem;
    if (!text.trim()) setText(exampleProblem);
    setSubmitted(value);
    setElapsed(0);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/work-order", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: value, workOrder: number }),
      });
      const data = (await res.json()) as WorkOrderResult;
      if (!data.ok) {
        setError(data.error);
        return;
      }
      setResult(data);
      window.scrollTo({ top: 0 });
    } catch {
      setError("That didn't go through. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit();
    }
  }

  function changeAnswer() {
    setResult(null);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }

  if (result) {
    return (
      <>
        <section className="answered" aria-labelledby="q">
          <div className="answered-head">
            <span>
              Work order <span className="wo-number">{number}</span>
            </span>
            <span className="pill pill-dark">Answered</span>
          </div>
          <h1 id="q" className="answered-question">
            What does your team still do by hand?
          </h1>
          <p className={submitted.length > 160 ? "visitor-text visitor-text-long" : "visitor-text"}>{submitted}</p>
          <button className="text-link no-print" type="button" onClick={changeAnswer}>
            Change your answer
          </button>
        </section>
        <AnswerView
          answer={result.answer}
          fallback={result.fallback}
          trace={result.trace}
          problem={submitted}
          workOrderNumber={number}
          headingRef={headingRef}
        />
      </>
    );
  }

  const chips = workOrders.filter((w) => w.featured && w.chip);

  return (
    <section className="hero" aria-labelledby="q">
      <div className="hero-main">
        <form onSubmit={submit}>
          <h1 id="q" className="question">
            <label htmlFor="problem">What does your team still do by hand?</label>
          </h1>
          <div className="wo-box">
            <div className="wo-box-head">
              <span>
                Work order <span className="wo-number">{number}</span>
              </span>
              <span className="pill">{loading ? "Working on it" : "Open"}</span>
            </div>
            <textarea
              ref={inputRef}
              id="problem"
              className="wo-input"
              rows={3}
              value={text}
              placeholder={exampleProblem}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKeyDown}
              readOnly={loading}
              maxLength={6000}
              aria-describedby="problem-hint problem-note"
            />
            <div className="wo-box-foot">
              <span className="wo-hint" id="problem-hint">
                Hiring instead? Paste your job post here.
              </span>
              <button className="btn btn-primary" type="submit" disabled={loading} aria-busy={loading}>
                {loading ? "Reading your work order" : "Show me where you'd start"}
              </button>
            </div>
          </div>
          <p className="note" id="problem-note">
            Please leave out anything confidential. I keep a copy of what you write here.
          </p>
          {error && (
            <p className="error-note" role="alert">
              {error}
            </p>
          )}
        </form>
        <div className="chips no-print">
          <span className="chips-label">Or see one I&apos;ve already closed:</span>
          {chips.map((w) => (
            <a className="chip" key={w.id} href={`#wo-${w.id}`} onClick={() => openWorkOrder(w.id)}>
              <CheckMark />
              {w.chip}
            </a>
          ))}
        </div>
      </div>

      {loading ? (
        <RunTrace
          title="This run"
          headingId="run-h"
          time={seconds(elapsed)}
          quote={submitted}
          steps={[
            { label: "Read", detail: "Reading your work order", state: "active" },
            { label: "Used", detail: "Matching it to work I've closed", state: "pending" },
            { label: "Checked", detail: "Checking every line against verified facts", state: "pending" },
          ]}
        />
      ) : (
        <RunTrace
          title="Sample run"
          headingId="run-h"
          time={seconds(sampleRun.ms)}
          quote={sampleRun.problem}
          steps={sampleRun.steps}
          meta={{ model: sampleRun.model, tokens: sampleRun.tokens, time: seconds(sampleRun.ms) }}
          animate
        />
      )}
    </section>
  );
}
