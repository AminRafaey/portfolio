import type { DeskHours } from "@/lib/desk";

export const profile = {
  name: "Amin Rafaey",
  role: "Applied AI Engineer",
  email: "aminrafaey543@gmail.com",
  linkedin: "https://www.linkedin.com/in/amin-rafaey-6b022315a/",
  github: "https://github.com/AminRafaey",
  repo: "https://github.com/AminRafaey/portfolio",
  loomIntro: "https://www.loom.com/share/5e17b46f19ed4c53b94421f996131561",
  /**
   * The video under the headline. It plays only when pressed. This is the Loom intro Amin recorded for the
   * site on 24 Dec 2026 ("Dependability, ownership, and remote team impact"). Loom and YouTube links both work.
   * Set to null to hide the button.
   */
  video: {
    url: "https://www.loom.com/share/5e17b46f19ed4c53b94421f996131561",
    title: "A quick intro from me",
    label: "Watch my 2-minute intro",
  } as { url: string; title: string; label: string } | null,
  /**
   * Desk hours, kept in US Eastern time so they follow US daylight saving like the Calendly event.
   * Shifts start Monday to Friday. Set to null to hide the desk status in the header.
   */
  deskHours: { timeZone: "America/New_York", start: "09:00", end: "19:00", days: [1, 2, 3, 4, 5] } as DeskHours | null,
  /**
   * Calendly event "Intro call with Amin": 20 minutes, US weekdays 8 AM to 6 PM Central.
   * Its third invitee question is "Anything that will help me prepare?", which links.ts prefills (a3).
   * NEXT_PUBLIC_BOOKING_URL overrides this.
   */
  bookingUrl: "https://calendly.com/tkturners/strategic-planning-session-1",
  /** The "When I'm not working" photo section (photos come from Airtable). Off for now; set to true to bring it back. */
  showAwayFromWork: false,
  /** Shown under "How I work". */
  howIWork: [
    { label: "Where", text: "Remote, from a dedicated office with fixed hours.", facts: ["remote-office"] },
    { label: "Hours", text: "US Eastern hours: 9 AM to 7 PM, Monday to Friday.", facts: ["us-hours"] },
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

/** The example in the empty field. The prepared demo answer matches it. */
export const exampleProblem = "We type supplier invoices into QuickBooks every week";
