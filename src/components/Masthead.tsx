"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content/profile";
import { deskState } from "@/lib/desk";

const timeFormat = (timeZone?: string) =>
  new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone });

/** Desk status in the visitor's own time, with the weekday when it isn't today for them. */
function deskStatus(now: Date): { label: string; value: string } | null {
  if (!profile.deskHours) return null;
  const state = deskState(now, profile.deskHours, profile.timeZone);
  if (!state) return null;
  const day = new Intl.DateTimeFormat("en-CA");
  const time = timeFormat().format(state.at);
  const value =
    day.format(state.at) === day.format(now)
      ? time
      : `${new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(state.at)} ${time}`;
  return { label: state.atDesk ? "At my desk until" : "Back at my desk", value };
}

export function Masthead() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const yours = now ? timeFormat().format(now) : "--:--";
  const mine = now ? timeFormat(profile.timeZone).format(now) : "--:--";
  const desk = now ? deskStatus(now) : null;

  return (
    <header className="masthead">
      <a className="masthead-name" href="/">
        <span className="masthead-title">{profile.name}</span>
        <span className="masthead-role">{profile.role}</span>
      </a>
      <nav className="masthead-nav no-print" aria-label="Sections">
        <a href="/#work-orders">Closed work orders</a>
        <a href="/#open-work-orders">Open work orders</a>
        <a href="/#how-i-work">How I work</a>
        <a href="/#contact">Contact</a>
      </nav>
      <div className="clocks" aria-live="off">
        <div className="clock">
          <span className="clock-label">Your time</span>
          <span className="clock-value">{yours}</span>
        </div>
        <div className="clock">
          <span className="clock-label">My time</span>
          <span className="clock-value">{mine}</span>
        </div>
        {desk && (
          <div className="clock">
            <span className="clock-label">{desk.label}</span>
            <span className="clock-value">{desk.value}</span>
          </div>
        )}
      </div>
    </header>
  );
}
