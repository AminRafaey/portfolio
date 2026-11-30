export type DeskHours = {
  /** "HH:MM" in my time zone. An end earlier than the start means the shift runs past midnight. */
  start: string;
  end: string;
  /** Days a shift starts on, in my time zone. 0 is Sunday. */
  days: number[];
};

export type DeskState = { atDesk: boolean; at: Date };

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function clockIn(date: Date, timeZone: string): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { day: WEEKDAYS.indexOf(get("weekday")), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
}

/**
 * Whether I'm at my desk now, and when that changes.
 * Minute math, so only use it with a time zone that has no daylight saving (Pakistan has none).
 */
export function deskState(now: Date, hours: DeskHours, timeZone: string): DeskState | null {
  if (hours.days.length === 0) return null;
  const { day, minutes } = clockIn(now, timeZone);
  const start = toMinutes(hours.start);
  const length = (toMinutes(hours.end) - start + 1440) % 1440 || 1440;
  const later = (mins: number) => new Date(now.getTime() + mins * 60_000);

  // A shift that started today, or yesterday and runs past midnight, may still be on.
  for (const back of [0, 1]) {
    const sinceStart = minutes + back * 1440 - start;
    if (hours.days.includes((day - back + 7) % 7) && sinceStart >= 0 && sinceStart < length) {
      return { atDesk: true, at: later(length - sinceStart) };
    }
  }
  for (let ahead = 0; ahead <= 7; ahead++) {
    const untilStart = ahead * 1440 + start - minutes;
    if (untilStart > 0 && hours.days.includes((day + ahead) % 7)) {
      return { atDesk: false, at: later(untilStart) };
    }
  }
  return null;
}
