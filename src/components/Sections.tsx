import Link from "next/link";
import { profile } from "@/content/profile";
import { daysLabel } from "@/lib/desk";
import { bookingHref, externalProps } from "./links";

/** Each step in "How I work", drawn in pencil like the sketch in the hero. */
const steps = [
  { title: "Find the work", text: "What your team does by hand" },
  { title: "Choose the tool", text: "Plain code first, AI where judgment matters" },
  { title: "Build it", text: "Agents, MCP tools, the workflow" },
  { title: "Prove it", text: "Evals on your real cases" },
  { title: "Run it safely", text: "Checks, retries, a human step" },
];

/** Hand-drawn circles: none closes perfectly, and each is traced a second time, like pencil. */
const circles = [
  "M27 5 C 40 5, 48 15, 47 27 C 46 39, 36 47, 25 46 C 13 45, 5 36, 6 24 C 7 13, 16 5, 29 7",
  "M24 6 C 37 4, 47 13, 47 25 C 47 38, 37 46, 26 46 C 14 46, 6 38, 5 26 C 5 15, 12 7, 26 8",
  "M30 6 C 42 8, 47 18, 46 28 C 45 39, 35 46, 24 45 C 12 44, 5 35, 6 23 C 7 12, 17 5, 27 5 C 30 5, 33 6, 34 7",
  "M22 6 C 35 3, 47 11, 47 24 C 47 37, 38 47, 26 47 C 13 47, 5 37, 5 25 C 5 13, 14 6, 25 6",
  "M26 5 C 39 5, 47 14, 47 26 C 47 38, 38 47, 26 47 C 14 47, 5 38, 5 26 C 5 14, 14 5, 28 6",
];
const tilts = [-4, 3, -2, 5, -3];
const traces = ["translate(1 -1)", "translate(-1 1)", "translate(1 1)", "translate(-1 -1)", ""];
const arrows = [
  ["M3 13 C 28 7, 52 17, 80 11 S 128 9, 150 13", "M141 6 L 152 13 L 142 19"],
  ["M3 10 C 30 16, 58 6, 86 12 S 130 15, 150 11", "M141 5 L 152 11 L 142 18"],
  ["M3 12 C 26 9, 56 15, 84 10 S 128 13, 150 12", "M141 6 L 152 12 L 142 18"],
  ["M3 11 C 32 15, 60 7, 88 12 S 132 10, 150 12", "M141 6 L 152 12 L 141 18"],
];
const downArrows = [
  ["M12 2 C 7 11, 17 19, 11 30", "M5 25 L 11 32 L 17 26"],
  ["M11 2 C 17 10, 6 19, 13 30", "M7 25 L 13 32 L 18 25"],
  ["M12 2 C 6 10, 18 20, 11 30", "M5 24 L 11 32 L 17 25"],
  ["M11 2 C 17 11, 7 19, 12 30", "M6 25 L 12 32 L 18 26"],
];

export function HowIWork() {
  return (
    <section className="how" id="how-i-work" aria-labelledby="how-h">
      <h2 id="how-h" className="h2">
        How I work
      </h2>
      <ol className="how-steps">
        {steps.map((step, i) => (
          <li className="how-step" key={step.title}>
            <div className="how-mark">
              <span className="how-circle" style={{ transform: `rotate(${tilts[i]}deg)` }}>
                <svg aria-hidden="true" width="52" height="52" viewBox="0 0 52 52" fill="none">
                  <path d={circles[i]} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  {i === steps.length - 1 ? (
                    <path
                      d="M24 9 C 36 8, 44 17, 43 27 C 42 37, 35 44, 25 43 C 15 42, 9 35, 9 25 C 9 16, 16 9, 27 10"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      opacity="0.6"
                    />
                  ) : (
                    <path d={circles[i]} stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.35" transform={traces[i]} />
                  )}
                </svg>
                <span className="how-num hand">{i + 1}</span>
              </span>
              {i < arrows.length && (
                <>
                  <svg className="how-arrow" aria-hidden="true" viewBox="0 0 160 24" fill="none">
                    <path d={arrows[i][0]} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d={arrows[i][1]} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <svg className="how-arrow-down" aria-hidden="true" width="24" height="40" viewBox="0 0 24 40" fill="none">
                    <path d={downArrows[i][0]} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d={downArrows[i][1]} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </>
              )}
            </div>
            <div className="how-text">
              <h3 className="how-title hand">{step.title}</h3>
              <p className="how-line hand">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Contact() {
  const booking = bookingHref();
  return (
    <section className="contact" id="contact" aria-labelledby="contact-h">
      <div className="contact-main">
        <h2 id="contact-h" className="contact-title">
          Rather talk it through?
        </h2>
        <p className="contact-text">Book 20 minutes, or send your task above and get a 2-minute video reply.</p>
      </div>
      <div className="contact-actions">
        <a className="btn btn-light btn-block" href={booking} {...externalProps(booking)}>
          Book 20 minutes
        </a>
        <p className="contact-links">
          <a href={`mailto:${profile.email}`}>Email</a>
          <a href={profile.linkedin}>LinkedIn</a>
          <a href={profile.github}>GitHub</a>
        </p>
      </div>
    </section>
  );
}

export function Footer() {
  const days = profile.deskHours ? daysLabel(profile.deskHours.days) : null;
  return (
    <footer className="footer">
      <span className="footer-note hand">Designed and built by me. The agent up top is real.</span>
      {days && <span>US Eastern hours, {days}</span>}
      <span className="footer-links">
        <Link href="/evals">How the agent is tested</Link>
        <a href={profile.repo}>This site&apos;s code</a>
      </span>
    </footer>
  );
}
