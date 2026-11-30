import { openWorkOrders } from "@/content/openWorkOrders";
import { profile } from "@/content/profile";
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
      <div className="open-list">
        {openWorkOrders.map((o) => (
          <div className="open-row" id={`owo-${o.id}`} key={o.id}>
            <span className="open-skill">{o.skill}</span>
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
            {o.status === "open" ? <span className="status">Open</span> : <span className="stamp">Closed</span>}
          </div>
        ))}
      </div>
    </section>
  );
}

export function HowIWork() {
  return (
    <section id="how-i-work" className="section no-print" aria-labelledby="hw-h">
      <h2 id="hw-h" className="h2">
        How I work
      </h2>
      <div className="order">
        {profile.howIWork.map((row) => (
          <div className="row" key={row.label}>
            <div className="row-label">{row.label}</div>
            <p className="row-body">{row.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="contact no-print" aria-labelledby="ct-h">
      <h2 id="ct-h" className="h2">
        Rather talk it through?
      </h2>
      <p className="contact-text">
        Write your problem in the work order at the top and I&apos;ll record you a 2-minute video reply within one
        working day. Or book 20 minutes with me.
      </p>
      <div className="contact-actions">
        <a className="btn btn-primary" href="/#problem">
          Write your problem
        </a>
        <a className="btn btn-secondary" href={bookingHref()} {...externalProps(bookingHref())}>
          Book 20 minutes
        </a>
        <a className="btn btn-secondary" href={profile.loomIntro}>
          Watch my intro video
        </a>
      </div>
      <div className="contact-links">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <a href={profile.linkedin}>LinkedIn</a>
        <a href={profile.github}>GitHub</a>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer no-print">
      <span>{profile.name}, Lahore</span>
      <a href="/evals">How this site&apos;s agent is tested</a>
      <a href={profile.repo}>This site&apos;s code</a>
    </footer>
  );
}
