"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content/profile";
import { deskState } from "@/lib/desk";

const timeFormat = () => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

const initials = profile.name
  .split(" ")
  .map((part) => part[0])
  .join("")
  .slice(0, 2);

/** Desk status in the visitor's own time, with the weekday when it isn't today for them. */
function deskStatus(now: Date): { atDesk: boolean; text: string } | null {
  if (!profile.deskHours) return null;
  const state = deskState(now, profile.deskHours);
  if (!state) return null;
  const day = new Intl.DateTimeFormat("en-CA");
  const time = timeFormat().format(state.at);
  const when =
    day.format(state.at) === day.format(now)
      ? time
      : `${new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(state.at)} ${time}`;
  return { atDesk: state.atDesk, text: state.atDesk ? `At my desk until ${when}` : `Back at my desk ${when}` };
}

export function Masthead() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const desk = now ? deskStatus(now) : null;

  return (
    <header className="masthead">
      <a className="brand" href="/">
        <span className="brand-mark" aria-hidden="true">
          {initials}
        </span>
        <span className="brand-text">
          <span className="brand-name">{profile.name}</span>
          <span className="brand-role">{profile.role}</span>
        </span>
      </a>
      <nav className="masthead-nav no-print" aria-label="Sections">
        <a href="/#work-orders">Closed work orders</a>
        <a href="/#open-work-orders">Open work orders</a>
        <a href="/#how-i-work">How I work</a>
        <a href="/#contact">Contact</a>
      </nav>
      <div className="masthead-status" aria-live="off">
        {desk && (
          <span className={desk.atDesk ? "desk" : "desk desk-off"}>
            <span className="desk-dot" aria-hidden="true" />
            {desk.text}
          </span>
        )}
        <span className="your-time">
          Your time <span className="your-time-value">{now ? timeFormat().format(now) : "--:--"}</span>
        </span>
      </div>
    </header>
  );
}
