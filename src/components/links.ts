import { profile } from "@/content/profile";

const MAILTO_BODY_LIMIT = 1500;
const BOOKING_NOTE_LIMIT = 300;

/**
 * The booking page. From a work order, the visitor's own words prefill Calendly's
 * "Anything that will help me prepare?" (the event's third question, so a3).
 * Falls back to an email when no booking page is set.
 */
export function bookingHref(workOrderNumber?: string, problem?: string): string {
  const booking = process.env.NEXT_PUBLIC_BOOKING_URL || profile.bookingUrl;
  if (!booking) {
    const subject = workOrderNumber ? `Work order ${workOrderNumber}: 20 minutes` : "20 minutes";
    return `mailto:${profile.email}?subject=${encodeURIComponent(subject)}`;
  }
  const url = new URL(booking);
  url.searchParams.set("utm_source", "portfolio");
  if (workOrderNumber) {
    const note = problem?.trim() ? `Work order ${workOrderNumber}: ${problem.trim()}` : `Work order ${workOrderNumber}`;
    url.searchParams.set("a3", note.length > BOOKING_NOTE_LIMIT ? `${note.slice(0, BOOKING_NOTE_LIMIT - 3)}...` : note);
  }
  return url.toString();
}

/** Booking pages open in a new tab so the visitor keeps their answer. */
export function externalProps(href: string) {
  return href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {};
}

export function emailWorkOrderHref(workOrderNumber: string, problem: string): string {
  const body = `Work order ${workOrderNumber}\n\nWhat my team still does by hand:\n${problem}`.slice(0, MAILTO_BODY_LIMIT);
  return `mailto:${profile.email}?subject=${encodeURIComponent(`Work order ${workOrderNumber}`)}&body=${encodeURIComponent(body)}`;
}

/** Opens a closed work order further down the page before the browser jumps to it. */
export function openWorkOrder(id: string) {
  const el = document.getElementById(`wo-${id}`);
  const details = el instanceof HTMLDetailsElement ? el : el?.querySelector("details");
  if (details) details.open = true;
}
