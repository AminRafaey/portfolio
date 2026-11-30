import type { DeskHours } from "@/lib/desk";

export const profile = {
  name: "Amin Rafaey",
  role: "Applied AI Engineer",
  email: "aminrafaey543@gmail.com",
  linkedin: "https://www.linkedin.com/in/amin-rafaey-6b022315a/",
  github: "https://github.com/AminRafaey",
  repo: "https://github.com/AminRafaey/portfolio",
  loomIntro: "https://www.loom.com/share/accf366604af47528c0033943abb8016",
  /** No daylight saving in Pakistan, so the desk math in the header stays simple. */
  timeZone: "Asia/Karachi",
  /**
   * US hours in Lahore time: shifts start Monday to Friday at 7 PM and end at 5 AM.
   * Set to null to show only the two clocks.
   */
  deskHours: { start: "19:00", end: "05:00", days: [1, 2, 3, 4, 5] } as DeskHours | null,
  /**
   * Calendly event "Intro call with Amin": 20 minutes, US weekdays 8 AM to 6 PM Central.
   * Its third invitee question is "Anything that will help me prepare?", which links.ts prefills (a3).
   * NEXT_PUBLIC_BOOKING_URL overrides this.
   */
  bookingUrl: "https://calendly.com/tkturners/strategic-planning-session-1",
  /** Shown under "How I work". */
  howIWork: [
    { label: "Where", text: "Lahore, Pakistan, from a dedicated office with fixed hours.", facts: ["remote-office"] },
    {
      label: "Hours",
      text: "US hours: 7 PM to 5 AM in Lahore, which overlaps the US Eastern working day.",
      facts: ["us-hours"],
    },
    {
      label: "Time gaps",
      text: "I've worked across a 3 to 4 hour gap with Germany and 12 to 13 hours with US clients.",
      facts: ["time-gaps"],
    },
    {
      label: "Every day",
      text: "A plan at the start of my day and an update at the end. Small PRs that merge on their own. Written handovers, and a screen recording when text isn't enough.",
      facts: ["async-habits"],
    },
    { label: "Teams", text: "The US, Germany, the Netherlands, Saudi Arabia, Dubai and Brazil.", facts: ["countries"] },
    { label: "Hire me as", text: "A full-time remote engineer or a contractor.", facts: [] as string[] },
  ],
};

/** The example in the empty box. The demo answer below matches it. */
export const exampleProblem = "We copy lead details from emails into our CRM every morning";
