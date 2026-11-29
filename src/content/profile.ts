export const profile = {
  name: "Amin Rafaey",
  role: "Applied AI Engineer",
  email: "aminrafaey543@gmail.com",
  linkedin: "https://www.linkedin.com/in/amin-rafaey-6b022315a/",
  github: "https://github.com/AminRafaey",
  repo: "https://github.com/AminRafaey/portfolio",
  loomIntro: "https://www.loom.com/share/accf366604af47528c0033943abb8016",
  /** No daylight saving in Pakistan, so the overlap math in the header stays simple. */
  timeZone: "Asia/Karachi",
  /**
   * TODO(Amin): your desk hours in Lahore time, e.g. { start: "11:00", end: "20:00" }.
   * While this is null, the header shows only the two clocks.
   */
  deskHours: null as null | { start: string; end: string },
  /** Shown under "How I work". */
  howIWork: [
    { label: "Where", text: "Lahore, Pakistan, from a dedicated office with fixed hours.", facts: ["remote-office"] },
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
