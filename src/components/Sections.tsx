import Image from "next/image";
import portrait from "@/assets/amin-portrait.jpg";
import { openWorkOrders } from "@/content/openWorkOrders";
import { profile } from "@/content/profile";
import { HoursBand } from "./HoursBand";
import { bookingHref, externalProps } from "./links";

export function OpenWorkOrders() {
  return (
    <section id="open-work-orders" className="section no-print" aria-labelledby="owo-h">
      <div className="section-head">
        <h2 id="owo-h" className="h2">
          Open work orders
        </h2>
        <p className="section-note">What I&apos;m building next, in public. Each one closes when its proof is live.</p>
      </div>
      <ul className="open-list">
        {openWorkOrders.map((o) => (
          <li className="open-item" id={`owo-${o.id}`} key={o.id}>
            {o.status === "open" ? (
              <span className="open-mark" aria-hidden="true" />
            ) : (
              <span className="open-mark open-mark-done" aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 12 12">
                  <path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            )}
            <div>
              <span className="open-skill">{o.skill}</span>
              <span className="visually-hidden">{o.status === "open" ? " (open)" : " (closed)"}</span>
              <p className="open-plan">
                {o.plan}
                {o.status === "closed" &&
                  o.proof?.map((p) => (
                    <span key={p.url}>
                      {" "}
                      <a href={p.url}>{p.label}</a>
                    </span>
                  ))}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HowIWork() {
  const rows = profile.deskHours ? profile.howIWork.filter((row) => row.label !== "Hours") : profile.howIWork;
  return (
    <section id="how-i-work" className="section no-print" aria-labelledby="hw-h">
      <h2 id="hw-h" className="h2">
        How I work
      </h2>
      <HoursBand />
      <div className="facts-grid">
        {rows.map((row) => (
          <div className="facts-item" key={row.label}>
            <h3 className="facts-label">{row.label}</h3>
            <p className="facts-text">{row.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Contact() {
  const booking = bookingHref();
  return (
    <section id="contact" className="contact no-print" aria-labelledby="ct-h">
      <Image
        className="contact-photo"
        src={portrait}
        alt={profile.name}
        sizes="(max-width: 640px) 128px, 200px"
        placeholder="blur"
      />
      <div className="contact-main">
        <h2 id="ct-h" className="h2">
          Rather talk it through?
        </h2>
        <p className="contact-text">
          Write your problem in the work order at the top and I&apos;ll record you a 2-minute video reply within one
          working day. Or book 20 minutes with me.
        </p>
        <div className="contact-links">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={profile.linkedin}>LinkedIn</a>
          <a href={profile.github}>GitHub</a>
        </div>
      </div>
      <div className="contact-actions">
        <a className="btn btn-light" href="/#problem">
          Write your problem
        </a>
        <a className="btn btn-outline-light" href={booking} {...externalProps(booking)}>
          Book 20 minutes
        </a>
        <a className="contact-video" href={profile.loomIntro}>
          Watch my intro video
        </a>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer no-print">
      <span>{profile.name}</span>
      <a href="/evals">How this site&apos;s agent is tested</a>
      <a href={profile.repo}>This site&apos;s code</a>
    </footer>
  );
}
