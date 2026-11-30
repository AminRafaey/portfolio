import assert from "node:assert/strict";
import { test } from "node:test";
import { bookingHref } from "../src/components/links";
import { deskState, type DeskHours } from "../src/lib/desk";

// Mon 30 Nov 2026 is a Monday. New York is UTC-5 in winter and UTC-4 in summer.
const eastern: DeskHours = { timeZone: "America/New_York", start: "09:00", end: "19:00", days: [1, 2, 3, 4, 5] };
const at = (iso: string, hours: DeskHours = eastern) => deskState(new Date(iso), hours);

test("Monday morning in New York: at my desk until 7 PM", () => {
  const s = at("2026-11-30T14:40:00Z"); // Mon 09:40 EST
  assert.equal(s?.atDesk, true);
  assert.equal(s?.at.toISOString(), "2026-12-01T00:00:00.000Z"); // Mon 19:00 EST
});

test("just before 9 AM: back at 9", () => {
  const s = at("2026-11-30T13:59:00Z");
  assert.equal(s?.atDesk, false);
  assert.equal(s?.at.toISOString(), "2026-11-30T14:00:00.000Z");
});

test("at 7 PM the day is over until 9 AM tomorrow", () => {
  const s = at("2026-12-01T00:00:00Z");
  assert.equal(s?.atDesk, false);
  assert.equal(s?.at.toISOString(), "2026-12-01T14:00:00.000Z");
});

test("weekend: back on Monday at 9 AM", () => {
  const s = at("2026-12-05T15:00:00Z"); // Sat 10:00 EST
  assert.equal(s?.atDesk, false);
  assert.equal(s?.at.toISOString(), "2026-12-07T14:00:00.000Z");
});

test("daylight saving starts over the weekend: Monday 9 AM is 13:00 UTC", () => {
  const s = at("2027-03-13T01:00:00Z"); // Fri 12 Mar, 20:00 EST
  assert.equal(s?.atDesk, false);
  assert.equal(s?.at.toISOString(), "2027-03-15T13:00:00.000Z"); // Mon 09:00 EDT
});

test("daylight saving ends over the weekend: Monday 9 AM is 14:00 UTC", () => {
  const s = at("2027-11-06T00:00:00Z"); // Fri 5 Nov, 20:00 EDT
  assert.equal(s?.atDesk, false);
  assert.equal(s?.at.toISOString(), "2027-11-08T14:00:00.000Z"); // Mon 09:00 EST
});

test("shifts that run past midnight still work", () => {
  const night: DeskHours = { timeZone: "Asia/Tokyo", start: "19:00", end: "05:00", days: [1, 2, 3, 4, 5] };
  const tue3am = at("2026-11-30T18:00:00Z", night); // Tue 03:00 JST, Monday's shift
  assert.equal(tue3am?.atDesk, true);
  assert.equal(tue3am?.at.toISOString(), "2026-11-30T20:00:00.000Z");
  const sat3am = at("2026-12-04T18:00:00Z", night); // Friday's shift runs into Saturday
  assert.equal(sat3am?.atDesk, true);
  const sun3am = at("2026-12-05T18:00:00Z", night);
  assert.equal(sun3am?.atDesk, false);
  assert.equal(sun3am?.at.toISOString(), "2026-12-07T10:00:00.000Z"); // Mon 19:00 JST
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
