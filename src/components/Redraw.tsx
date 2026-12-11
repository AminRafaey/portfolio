"use client";

import { useId, useState, type CSSProperties } from "react";
import { workOrdersById } from "@/content/workOrders";
import { shortName } from "@/lib/trace";
import { Icon, iconFor } from "./icons";
import { caseHref } from "./links";
import { ProofChips } from "./ProofChips";

/** One box in the AI workflow. human marks the step where a person decides; it hangs off the step before it. */
export type DrawnStep = { label: string; note?: string; human?: boolean; why?: string; facts?: string[] };

/** Manual work drawn in pencil, then the AI workflow that replaces it. */
export type Drawing = {
  sketchTitle: string;
  manual: string[];
  aiTitle: string;
  steps: DrawnStep[];
  /** A closed work order to point to under the workflow. */
  closest?: string;
};

type Props = {
  drawing: Drawing;
  /** Approaches drawn struck through, in orange, under the workflow. */
  ruledOut?: { approach: string; reason: string }[];
  /** Steps open a "Why this step" note when pressed. */
  interactive?: boolean;
  /** Cross the sketch out and draw the workflow in, once, when it appears. */
  animate?: boolean;
  /** Sketch, arrow and workflow stacked, for narrow places like the case study panel. */
  stacked?: boolean;
  label: string;
};

type Row = { step: DrawnStep; index: number; branch?: { step: DrawnStep; index: number } };

/** A step where a person decides hangs off the step before it, as a branch. */
function rowsOf(steps: DrawnStep[]): Row[] {
  const rows: Row[] = [];
  steps.forEach((step, index) => {
    const last = rows[rows.length - 1];
    if (step.human && last && !last.branch && !last.step.human) last.branch = { step, index };
    else rows.push({ step, index });
  });
  return rows;
}

const delay = (seconds: number) => ({ "--d": `${seconds.toFixed(2)}s` }) as CSSProperties;

export function Redraw({ drawing, ruledOut = [], interactive = false, animate = false, stacked = false, label }: Props) {
  const uid = useId();
  const pen = `rd-pen-${uid.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const rows = rowsOf(drawing.steps);
  const firstBranch = rows.findIndex((r) => r.branch);
  const [open, setOpen] = useState<number | null>(() => {
    if (!interactive || !rows.length) return null;
    const row = rows[firstBranch >= 0 ? firstBranch : Math.min(1, rows.length - 1)];
    return row.step.why ? row.index : null;
  });

  // Timing of the one animated moment: the sketch is crossed out, then the workflow is drawn in.
  const strikeAt = (i: number) => 0.5 + i * 0.25;
  const drawAt = strikeAt(drawing.manual.length) + 0.2;
  const nodeAt = (k: number) => drawAt + 0.45 + k * 0.14;
  let order = 0;

  const node = (step: DrawnStep, index: number, end: boolean, branch: boolean) => {
    const icon = iconFor(step.label, Boolean(step.human));
    const classes = [
      "rd-node",
      step.human ? "rd-node-human" : "",
      interactive ? (open === index ? "rd-node-open" : "") : end && !branch ? "rd-node-end" : "",
    ]
      .filter(Boolean)
      .join(" ");
    const body = (
      <>
        <Icon name={!interactive && end && !branch ? "done" : icon} />
        <span className="rd-node-text">
          <span className="rd-node-label">{step.label}</span>
          {step.note && <span className="rd-node-note">{step.note}</span>}
        </span>
      </>
    );
    const style = delay(nodeAt(order++));
    if (interactive && step.why) {
      return (
        <button
          type="button"
          className={classes}
          style={style}
          aria-expanded={open === index}
          aria-controls={`${uid}-why-${index}`}
          onClick={() => setOpen(open === index ? null : index)}
        >
          {body}
        </button>
      );
    }
    return (
      <div className={classes} style={style}>
        {body}
      </div>
    );
  };

  const why = (step: DrawnStep, index: number) =>
    interactive && open === index && step.why ? (
      <div className="rd-why" id={`${uid}-why-${index}`} role="region" aria-label={`Why: ${step.label}`}>
        <p className="rd-why-title">Why this step</p>
        <p className="rd-why-text">{step.why}</p>
        {step.facts && <ProofChips factIds={step.facts} />}
      </div>
    ) : null;

  const closest = drawing.closest && workOrdersById[drawing.closest] ? drawing.closest : null;
  const classes = ["rd", animate ? "rd-animate" : "", interactive ? "rd-interactive" : "", stacked ? "rd-stacked" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <figure className={classes} aria-label={label}>
      <div className="rd-sketch">
        <p className="rd-sketch-title hand">{drawing.sketchTitle}</p>
        <ol className="rd-manual hand">
          {drawing.manual.map((item, i) => (
            <li key={i}>
              <span className="rd-num">{i + 1}.</span>
              <span className="rd-struck">
                {item}
                <span className="rd-strike" style={delay(strikeAt(i))} aria-hidden="true" />
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="rd-arrow" aria-hidden="true">
        <span className="rd-arrow-label hand">redrawn</span>
        <svg className="rd-arrow-wide" width="150" height="86" viewBox="0 0 150 86" fill="none">
          <path className="rd-draw" style={delay(drawAt)} d="M6 20 C 52 4, 104 12, 118 70" stroke={`url(#${pen})`} strokeWidth="2.6" strokeLinecap="round" />
          <path className="rd-fade" style={delay(drawAt + 0.6)} d="M106 62 L 118 74 L 128 60" stroke="#2b4bee" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg className="rd-arrow-down" width="34" height="46" viewBox="0 0 34 46" fill="none">
          <path className="rd-draw" style={delay(drawAt)} d="M10 3 C 22 14, 22 28, 16 40" stroke={`url(#${pen}-down)`} strokeWidth="2.4" strokeLinecap="round" />
          <path className="rd-fade" style={delay(drawAt + 0.5)} d="M9 34 L 16 42 L 23 35" stroke="#2b4bee" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <defs>
            <linearGradient id={pen} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#6b7080" />
              <stop offset="1" stopColor="#2b4bee" />
            </linearGradient>
            <linearGradient id={`${pen}-down`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6b7080" />
              <stop offset="1" stopColor="#2b4bee" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="rd-blueprint">
        <p className="rd-ai-title" style={delay(drawAt + 0.3)}>
          {drawing.aiTitle}
        </p>
        <ol className="rd-flow">
          {rows.map((row, r) => {
            const end = r === rows.length - 1;
            return (
              <li className="rd-step" key={row.index}>
                {r > 0 && <span className="rd-wire" style={delay(nodeAt(order) - 0.07)} aria-hidden="true" />}
                <div className={row.branch ? "rd-row rd-row-branch" : "rd-row"}>
                  {node(row.step, row.index, end, false)}
                  {row.branch && (
                    <>
                      <span className="rd-dash" style={delay(nodeAt(order) - 0.07)} aria-hidden="true" />
                      {node(row.branch.step, row.branch.index, end, true)}
                    </>
                  )}
                </div>
                {why(row.step, row.index)}
                {row.branch && why(row.branch.step, row.branch.index)}
              </li>
            );
          })}
        </ol>

        {ruledOut.length > 0 && (
          <div className="rd-ruled-list">
            {ruledOut.map((r, i) => (
              <div className="rd-ruled" key={i} style={delay(nodeAt(order++))}>
                <p className="rd-ruled-node">
                  <Icon name="no" />
                  <span className="visually-hidden">Ruled out: </span>
                  <s>{r.approach}</s>
                </p>
                <p className="rd-ruled-why">{r.reason}</p>
              </div>
            ))}
          </div>
        )}

        {closest && (
          <a className="rd-chip" href={caseHref(closest)} style={delay(nodeAt(order++))}>
            Closest I&apos;ve built: {shortName(closest)}
          </a>
        )}
      </div>
    </figure>
  );
}
