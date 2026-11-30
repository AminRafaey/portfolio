"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content/profile";
import { clockLabel, daysLabel, nextShift } from "@/lib/desk";

type Band = { on: boolean[]; now: number; place: string; range: string | null };

const LABELS = [0, 3, 6, 9, 12, 15, 18, 21].map((h) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? "AM" : "PM"}`);

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
}

function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/** Which of the 24 hour cells overlap a shift that starts at startMin and lasts lengthMin, wrapping past midnight. */
function cellsFor(startMin: number, lengthMin: number): boolean[] {
  return Array.from({ length: 24 }, (_, h) =>
    [0, 1440, -1440].some((offset) => {
      const s = startMin + offset;
      return s < h * 60 + 60 && s + lengthMin > h * 60;
    }),
  );
}

/** What the server renders: the hours in the time zone they're kept in. */
function homeBand(): Band | null {
  const hours = profile.deskHours;
  if (!hours) return null;
  const start = toMinutes(hours.start);
  const length = (toMinutes(hours.end) - start + 1440) % 1440 || 1440;
  return { on: cellsFor(start, length), now: -1, place: hours.timeZone.split("/").pop()!.replace(/_/g, " "), range: null };
}

/** In the browser: the same hours in the visitor's own time. */
function localBand(now: Date): Band | null {
  const hours = profile.deskHours;
  if (!hours) return null;
  const shift = nextShift(now, hours);
  if (!shift) return null;
  const length = Math.round((shift.end.getTime() - shift.start.getTime()) / 60_000);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });
  const local = `${time.format(shift.start)} to ${time.format(shift.end)}`;
  const sameAsHome = zone === hours.timeZone;
  return {
    on: cellsFor(minutesOfDay(shift.start), length),
    now: now.getHours(),
    place: zone.split("/").pop()?.replace(/_/g, " ") || "Where you are",
    range: sameAsHome ? null : local,
  };
}

export function HoursBand() {
  const hours = profile.deskHours;
  const [band, setBand] = useState<Band | null>(homeBand);

  useEffect(() => {
    const update = () => setBand(localBand(new Date()) ?? homeBand());
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);

  if (!hours || !band) return null;
  const when = `${clockLabel(hours.start)} to ${clockLabel(hours.end)}, ${daysLabel(hours.days)}`;

  return (
    <div className="hours">
      <div className="hours-head">
        <h3 className="hours-title">US Eastern hours</h3>
        <p className="hours-note">{when}. Shown in your time.</p>
      </div>
      <div className="hours-row">
        <span className="hours-row-label">
          Your time<span>{band.place}</span>
        </span>
        <div className="hours-track">
          <div
            className="hours-grid"
            role="img"
            aria-label={band.range ? `My desk hours in your time: ${band.range}` : `My desk hours: ${when}`}
          >
            {band.on.map((on, h) => (
              <span
                key={h}
                className={["hours-cell", on ? "hours-cell-on" : "", h === band.now ? "hours-cell-now" : ""].join(" ").trim()}
              />
            ))}
          </div>
          <div className="hours-grid hours-labels" aria-hidden="true">
            {LABELS.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
        </div>
      </div>
      {band.range && <p className="hours-caption">That&apos;s {band.range} where you are. The outlined hour is now.</p>}
    </div>
  );
}
