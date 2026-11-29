import { profile } from "@/content/profile";

const MAILTO_BODY_LIMIT = 1500;

export function bookingHref(workOrderNumber?: string): string {
  const booking = process.env.NEXT_PUBLIC_BOOKING_URL;
  if (booking) return booking;
  const subject = workOrderNumber ? `Work order ${workOrderNumber}: 20 minutes` : "20 minutes";
  return `mailto:${profile.email}?subject=${encodeURIComponent(subject)}`;
}

export function emailWorkOrderHref(workOrderNumber: string, problem: string): string {
  const body = `Work order ${workOrderNumber}\n\nWhat my team still does by hand:\n${problem}`.slice(0, MAILTO_BODY_LIMIT);
  return `mailto:${profile.email}?subject=${encodeURIComponent(`Work order ${workOrderNumber}`)}&body=${encodeURIComponent(body)}`;
}

/** Opens a closed work order further down the page before the browser jumps to it. */
export function openWorkOrder(id: string) {
  const el = document.getElementById(`wo-${id}`);
  if (el instanceof HTMLDetailsElement) el.open = true;
}
