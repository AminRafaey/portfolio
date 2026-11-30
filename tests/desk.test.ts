import assert from "node:assert/strict";
import { test } from "node:test";
import { bookingHref } from "../src/components/links";
import { deskState, type DeskHours } from "../src/lib/desk";

// Lahore is UTC+5 all year. Mon 30 Nov 2026 is a Monday.
const usHours: DeskHours = { start: "19:00", end: "05:00", days: [1, 2, 3, 4, 5] };
const tz = "Asia/Karachi";
const at = (iso: string) => deskState(new Date(iso), usHours, tz);

test("Monday evening in Lahore: at my desk until 5 AM", () => {
  const s = at("2026-11-30T15:00:00Z"); // Mon 20:00 PKT
  assert.equal(s?.atDesk, true);
  assert.equal(s?.at.toISOString(), "2026-12-01T00:00:00.000Z"); // Tue 05:00 PKT
});

test("after midnight the shift that started yesterday is still on", () => {
  const s = at("2026-11-30T22:00:00Z"); // Tue 03:00 PKT
  assert.equal(s?.atDesk, true);
  assert.equal(s?.at.toISOString(), "2026-12-01T00:00:00.000Z");
});

test("at 5 AM the shift is over until 7 PM", () => {
  const s = at("2026-12-01T00:00:00Z"); // Tue 05:00 PKT
  assert.equal(s?.atDesk, false);
  assert.equal(s?.at.toISOString(), "2026-12-01T14:00:00.000Z"); // Tue 19:00 PKT
});

test("Friday's shift runs into Saturday morning", () => {
  const s = at("2026-12-04T22:00:00Z"); // Sat 03:00 PKT
  assert.equal(s?.atDesk, true);
  assert.equal(s?.at.toISOString(), "2026-12-05T00:00:00.000Z");
});

test("weekend: back on Monday at 7 PM", () => {
  for (const iso of ["2026-12-05T15:00:00Z", "2026-12-05T22:00:00Z"]) {
    const s = at(iso); // Sat 20:00 and Sun 03:00 PKT
    assert.equal(s?.atDesk, false);
    assert.equal(s?.at.toISOString(), "2026-12-07T14:00:00.000Z"); // Mon 19:00 PKT
  }
});

test("daytime hours still work", () => {
  const s = deskState(new Date("2026-11-30T07:00:00Z"), { start: "11:00", end: "20:00", days: [1] }, tz);
  assert.equal(s?.atDesk, true);
  assert.equal(s?.at.toISOString(), "2026-11-30T15:00:00.000Z");
});

test("booking link prefills the visitor's words for Calendly", () => {
  const plain = new URL(bookingHref());
  assert.equal(plain.searchParams.get("utm_source"), "portfolio");
  assert.equal(plain.searchParams.get("a3"), null);

  const fromOrder = new URL(bookingHref("3888", "x".repeat(1000)));
  const note = fromOrder.searchParams.get("a3") ?? "";
  assert.ok(note.startsWith("Work order 3888: xxx"));
  assert.ok(note.length <= 300);
});
