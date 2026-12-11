"use client";

import { useEffect, useState } from "react";
import avatar1x from "@/assets/amin-avatar-40.jpg";
import avatar2x from "@/assets/amin-avatar-80.jpg";
import avatar3x from "@/assets/amin-avatar-120.jpg";
import { profile } from "@/content/profile";
import { deskState } from "@/lib/desk";
import { bookingHref, externalProps } from "./links";

/** "At my desk now", or when I'm back, in the visitor's own time and with the weekday when it isn't today for them. */
function deskStatus(now: Date): { atDesk: boolean; text: string } | null {
  if (!profile.deskHours) return null;
  const state = deskState(now, profile.deskHours);
  if (!state) return null;
  if (state.atDesk) return { atDesk: true, text: "At my desk now" };
  const day = new Intl.DateTimeFormat("en-CA");
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(state.at);
  const when =
    day.format(state.at) === day.format(now) ? time : `${new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(state.at)} ${time}`;
  return { atDesk: false, text: `Back at my desk ${when}` };
}

export function Masthead() {
  const [now, setNow] = useState<Date | null>(null);
  const booking = bookingHref();

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const desk = now ? deskStatus(now) : null;

  return (
    <header className="masthead">
      <a className="brand" href="/">
        {/* Pre-sized and sharpened for each screen density, shown pixel for pixel: resizing a face this small on the fly blurs it. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="brand-photo"
          src={avatar2x.src}
          srcSet={`${avatar1x.src} 1x, ${avatar2x.src} 2x, ${avatar3x.src} 3x`}
          alt=""
          width={40}
          height={40}
          fetchPriority="high"
        />
        <span className="brand-text">
          <span className="brand-name">{profile.name}</span>
          <span className="brand-role">{profile.role}</span>
        </span>
      </a>
      <div className="masthead-side">
        {desk && (
          <span className={desk.atDesk ? "desk" : "desk desk-off"}>
            <span className="desk-dot" aria-hidden="true" />
            {desk.text}
          </span>
        )}
        <a className="btn btn-ink masthead-book no-print" href={booking} {...externalProps(booking)}>
          Book 20 minutes
        </a>
      </div>
    </header>
  );
}
