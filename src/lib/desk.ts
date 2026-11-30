export type DeskHours = {
  /** The time zone the hours are kept in, such as "America/New_York". */
  timeZone: string;
  /** "HH:MM" in that time zone. An end earlier than the start means the shift runs past midnight. */
  start: string;
  end: string;
  /** Days a shift starts on, in that time zone. 0 is Sunday. */
  days: number[];
};

export type DeskState = { atDesk: boolean; at: Date };

function wallClock(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { y: get("year"), m: get("month"), d: get("day"), h: get("hour"), min: get("minute"), s: get("second") };
}

/** Minutes the time zone is ahead of UTC at this instant. */
function offsetMinutes(date: Date, timeZone: string): number {
  const w = wallClock(date, timeZone);
  return Math.round((Date.UTC(w.y, w.m - 1, w.d, w.h, w.min, w.s) - date.getTime()) / 60_000);
}

/** The instant a wall clock in the time zone shows this date and time, daylight saving included. */
function zonedInstant(y: number, m: number, d: number, minutes: number, timeZone: string): number {
  const asUtc = Date.UTC(y, m - 1, d, 0, minutes);
  const first = asUtc - offsetMinutes(new Date(asUtc), timeZone) * 60_000;
  return asUtc - offsetMinutes(new Date(first), timeZone) * 60_000;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
}

/** The shift I'm in now, or the next one. */
export function nextShift(now: Date, hours: DeskHours): { start: Date; end: Date } | null {
  if (hours.days.length === 0) return null;
  const start = toMinutes(hours.start);
  const end = toMinutes(hours.end);
  const overnight = end <= start;
  const today = wallClock(now, hours.timeZone);
  const t = now.getTime();

  // Yesterday's shift may still be on if it runs past midnight; then look a week ahead.
  for (let k = -1; k <= 7; k++) {
    const day = new Date(Date.UTC(today.y, today.m - 1, today.d + k));
    if (!hours.days.includes(day.getUTCDay())) continue;
    const [y, m, d] = [day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate()];
    const shiftEnd = zonedInstant(y, m, d + (overnight ? 1 : 0), end, hours.timeZone);
    if (shiftEnd > t) return { start: new Date(zonedInstant(y, m, d, start, hours.timeZone)), end: new Date(shiftEnd) };
  }
  return null;
}

/** Whether I'm at my desk now, and when that changes. */
export function deskState(now: Date, hours: DeskHours): DeskState | null {
  const shift = nextShift(now, hours);
  if (!shift) return null;
  return shift.start.getTime() <= now.getTime()
    ? { atDesk: true, at: shift.end }
    : { atDesk: false, at: shift.start };
}

/** "09:00" and "19:00" as "9 AM" and "7 PM". */
export function clockLabel(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`;
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** [1, 2, 3, 4, 5] as "Monday to Friday". */
export function daysLabel(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  const run = sorted.every((d, i) => i === 0 || d === sorted[i - 1] + 1);
  if (run && sorted.length > 2) return `${DAY_NAMES[sorted[0]]} to ${DAY_NAMES[sorted[sorted.length - 1]]}`;
  return sorted.map((d) => DAY_NAMES[d]).join(", ");
}
