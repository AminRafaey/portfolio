"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { heroExample } from "@/content/heroExample";
import { exampleProblem, profile } from "@/content/profile";
import type { AgentAnswer, WorkOrderResult } from "@/lib/types";
import { DecidedTrace } from "./DecidedTrace";
import { JobPostView } from "./JobPostView";
import { bookingHref, externalProps } from "./links";
import { Redraw, type Drawing } from "./Redraw";
import { VideoButton } from "./VideoButton";
import { MicButton, useVoiceInput, VoiceBar } from "./VoiceInput";
import { VideoReplyForm } from "./VideoReplyForm";

type Answered = Extract<WorkOrderResult, { ok: true }>;

const seconds = (ms: number) => (ms / 1000).toFixed(1);

/** The visitor's problem as a drawing: their manual steps in pencil, then the workflow the agent planned. */
export function drawingFor(answer: AgentAnswer, text: string): Drawing {
  const manual = answer.manual_steps.length ? answer.manual_steps : [text.length > 60 ? `${text.slice(0, 57).trimEnd()}...` : text];
  return {
    sketchTitle: "Your team, by hand",
    manual,
    aiTitle: "With AI",
    steps: answer.steps.map((s) => ({ label: s.label, human: s.human, why: s.text, facts: s.fact_ids })),
    closest: answer.closest_work_order !== "none" ? answer.closest_work_order : undefined,
  };
}

/** The hero: the headline, the example drawing and the field to try it. After an answer, the visitor's own drawing. */
export function WorkOrderDesk({ example = heroExample, voice: voiceOn = false }: { example?: Drawing; voice?: boolean }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Answered | null>(null);
  const [submitted, setSubmitted] = useState("");
  const [number, setNumber] = useState("----");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [focusTick, setFocusTick] = useState(0);
  const voice = useVoiceInput({
    onText: (said) => {
      setText((typed) => (typed.trim() ? `${typed.trim()} ${said}` : said).slice(0, 6000));
      setFocusTick((n) => n + 1);
    },
    onError: setError,
  });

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
    if (!loading) return;
    const started = Date.now();
    const id = window.setInterval(() => setElapsed(Date.now() - started), 100);
    return () => window.clearInterval(id);
  }, [loading]);

  // The field grows with what's typed or pasted, so a job post fits.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [text, result, voice.active]);

  // After speaking, the words are in the field: put the cursor at the end so they can be checked and sent.
  useEffect(() => {
    if (!focusTick) return;
    const el = inputRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, [focusTick]);

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (loading || voice.active) return;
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

  function focusField() {
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.scrollIntoView({ block: "center" });
    });
  }

  if (result) {
    return (
      <AnsweredHero
        result={result}
        problem={submitted}
        number={number}
        onChange={() => {
          setResult(null);
          focusField();
        }}
      />
    );
  }

  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="hero-intro">
        <h1 id="hero-h" className="hero-title">
          I turn manual work into AI workflows.
        </h1>
        <p className="hero-sub">7+ years building products with founders.</p>
        {profile.video && <VideoButton video={profile.video} onTry={focusField} />}
      </div>
      <form className="hero-try try" onSubmit={submit}>
          <label className="try-label" htmlFor="task">
            Try it: what does your team still do by hand?
          </label>
          <div className={`try-field${voice.active ? " try-field-voice" : ""}`}>
            <textarea
              ref={inputRef}
              id="task"
              className="try-input"
              rows={1}
              value={text}
              placeholder={exampleProblem}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKeyDown}
              readOnly={loading || voice.active}
              maxLength={6000}
              aria-describedby="task-note"
            />
            {voice.active ? (
              <VoiceBar voice={voice} />
            ) : (
              <div className="try-actions">
                {voiceOn && <MicButton voice={voice} disabled={loading} />}
                <button className="btn btn-primary try-button" type="submit" disabled={loading} aria-busy={loading}>
                  {loading ? "Drawing it" : "Redraw it"}
                </button>
              </div>
            )}
          </div>
          <span className="visually-hidden" aria-live="polite">
            {voice.announcement}
          </span>
          <p className="try-note" id="task-note">
            Hiring? Paste your job post instead. I keep a copy, so leave out anything confidential.
          </p>
          {error && (
            <p className="error-note" role="alert">
              {error}
            </p>
          )}
      </form>

      <div className="hero-visual">
        {loading ? (
          <div className="rd rd-loading" aria-live="polite">
            <div className="rd-sketch">
              <p className="rd-sketch-title hand">Your words</p>
              <p className="rd-quote hand">{submitted.length > 220 ? `${submitted.slice(0, 217).trimEnd()}...` : submitted}</p>
            </div>
            <div className="rd-arrow" aria-hidden="true">
              <span className="rd-arrow-label hand">redrawing</span>
            </div>
            <div className="rd-blueprint">
              <p className="rd-ai-title">Drawing your workflow, {seconds(elapsed)} s</p>
              <div className="rd-skeleton" />
              <div className="rd-skeleton" />
              <div className="rd-skeleton" />
            </div>
          </div>
        ) : (
          <Redraw drawing={example} animate label="Example: refund emails handled by hand, redrawn as an AI workflow that sends unclear cases to a person" />
        )}
      </div>
    </section>
  );
}

function AnsweredHero({ result, problem, number, onChange }: { result: Answered; problem: string; number: string; onChange: () => void }) {
  const { answer, fallback, trace } = result;
  const [showForm, setShowForm] = useState(fallback);
  const [showTrace, setShowTrace] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const booking = bookingHref(number, problem);
  const answered = !fallback && answer.kind !== "off_topic";

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  let meta = "";
  if (answered) {
    const what = answer.kind === "job_post" ? "Every match" : "Every step";
    meta = trace.demo
      ? `A prepared answer, since no AI model is connected right now. ${what} points to work I've shipped.`
      : `${answer.kind === "job_post" ? "Read" : "Drawn"} in ${seconds(trace.ms)} seconds. ${what} points to work I've shipped.`;
  }

  let visual: React.ReactNode;
  if (answer.kind === "off_topic") {
    visual = (
      <div className="note-card">
        <h2 className="note-title">Let&apos;s try a real one</h2>
        <p className="note-text">{answer.note || "Tell me about something your team still does by hand."}</p>
        <button className="btn btn-secondary" type="button" onClick={onChange}>
          Write a different one
        </button>
      </div>
    );
  } else if (fallback) {
    visual = (
      <div className="note-card">
        <h2 className="note-title">I&apos;d rather answer this one myself</h2>
        <p className="note-text">
          {answer.note || "I couldn't back enough of an answer with proof, so I'll reply to you myself."} Send me your work
          order and I&apos;ll record you a 2-minute video reply within one working day.
        </p>
      </div>
    );
  } else if (answer.kind === "job_post") {
    visual = <JobPostView answer={answer} />;
  } else {
    visual = (
      <Redraw
        drawing={drawingFor(answer, problem)}
        ruledOut={answer.ruled_out}
        interactive
        animate
        label="Your task, redrawn as an AI workflow. Press a step to see why it's there."
      />
    );
  }

  return (
    <section className="hero hero-answered" aria-labelledby="answer-h">
      <div className="hero-intro">
        <p className="answer-meta">
          Work order <strong className="wo-number">{number}</strong>
          <span className="pill pill-dark">Answered</span>
        </p>
        <h1 id="answer-h" ref={headingRef} tabIndex={-1} className={problem.length > 140 ? "answer-title answer-title-long" : "answer-title"}>
          {problem}
        </h1>
        <button className="text-link" type="button" onClick={onChange}>
          Change it
        </button>
      </div>
      <div className="hero-try">
        <div className="answer-actions">
          <a className="btn btn-primary btn-block" href={booking} {...externalProps(booking)}>
            Book 20 minutes about this
          </a>
          {showForm ? (
            <VideoReplyForm workOrderNumber={number} problem={problem} />
          ) : (
            <button className="btn btn-secondary btn-block" type="button" onClick={() => setShowForm(true)}>
              Get a 2-minute video reply
            </button>
          )}
        </div>
        {answered && (
          <p className="answer-small">
            {meta}{" "}
            <button className="link-button" type="button" aria-expanded={showTrace} onClick={() => setShowTrace(!showTrace)}>
              See how it was drawn
            </button>
          </p>
        )}
        {answered && showTrace && <DecidedTrace trace={trace} />}
      </div>
      <div className="hero-visual" aria-live="polite">
        {visual}
      </div>
    </section>
  );
}
