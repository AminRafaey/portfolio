"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content/profile";

const timeFormat = (timeZone?: string) =>
  new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone });

function minutesInZone(date: Date, timeZone: string): number {
  const parts = timeFormat(timeZone).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return get("hour") * 60 + get("minute");
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
}

/** Desk status in the visitor's own time. Pakistan has no daylight saving, so minute math is safe. */
function deskStatus(now: Date): { label: string; value: string } | null {
  if (!profile.deskHours) return null;
  const nowMin = minutesInZone(now, profile.timeZone);
  const start = toMinutes(profile.deskHours.start);
  const end = toMinutes(profile.deskHours.end);
  const local = timeFormat();
  if (nowMin >= start && nowMin < end) {
    return { label: "At my desk until", value: local.format(new Date(now.getTime() + (end - nowMin) * 60_000)) };
  }
  const untilStart = (start - nowMin + 1440) % 1440;
  return { label: "Back at my desk", value: local.format(new Date(now.getTime() + untilStart * 60_000)) };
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
