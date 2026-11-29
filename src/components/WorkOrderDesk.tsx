"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { exampleProblem } from "@/content/profile";
import { workOrders } from "@/content/workOrders";
import type { WorkOrderResult } from "@/lib/types";
import { AnswerView } from "./AnswerView";
import { openWorkOrder } from "./links";

type Answered = Extract<WorkOrderResult, { ok: true }>;

function CheckMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path d="M2.5 7.5l3 3 6-7" fill="none" stroke="#b8322a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function WorkOrderDesk() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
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

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (loading) return;
    const value = text.trim() || exampleProblem;
    if (!text.trim()) setText(exampleProblem);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/work-order", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: value }),
      });
      const data = (await res.json()) as WorkOrderResult;
      if (!data.ok) {
        setError(data.error);
        return;
      }
      setSubmitted(value);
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
        <section className="intake intake-answered" aria-labelledby="q">
          <div className="wo-head">
            <span>
              Work order <span className="wo-number">{number}</span>
            </span>
            <span className="stamp stamp-lands">Answered</span>
          </div>
          <h1 id="q" className="question question-small">
            What does your team{" "}
            <br className="wide-only" />
            still do by hand?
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
    <section className="intake" aria-labelledby="q">
      <div className="wo-head">
        <span>
          Work order <span className="wo-number">{number}</span>
        </span>
        <span className="status">Open</span>
      </div>
      <form onSubmit={submit}>
        <h1 id="q" className="question">
          <label htmlFor="problem">
            What does your team{" "}
            <br className="wide-only" />
            still do by hand?
          </label>
        </h1>
        <div className="intake-row">
          <textarea
            ref={inputRef}
            id="problem"
            className="blank"
            rows={1}
            value={text}
            placeholder={exampleProblem}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            readOnly={loading}
            maxLength={6000}
            aria-describedby="problem-hint"
          />
          <button className="btn btn-primary" type="submit" disabled={loading} aria-busy={loading}>
            {loading ? "Reading your problem" : "Show me where you'd start"}
          </button>
        </div>
        <p className="hint" id="problem-hint">
          Hiring instead? Paste your job post in the same box. Please leave out anything confidential.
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
    </section>
  );
}
