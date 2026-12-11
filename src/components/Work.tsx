"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { workOrders, workOrdersById } from "@/content/workOrders";
import { shortName } from "@/lib/trace";
import type { WorkOrder } from "@/lib/types";
import { Icon } from "./icons";
import { bookingHref, caseHref, externalProps } from "./links";
import { Redraw } from "./Redraw";

const featured = workOrders.filter((w) => w.featured && w.card);
const others = workOrders.filter((w) => !(w.featured && w.card));

function caseFromHash(): string | null {
  const match = window.location.hash.match(/^#case-([a-z0-9-]+)$/);
  return match && workOrdersById[match[1]]?.card ? match[1] : null;
}

/** "Work I've shipped": three cards, the rest behind a click, and a panel for each case study. */
export function Work() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    const read = () => setOpenId(caseFromHash());
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const close = useCallback(() => {
    setOpenId(null);
    if (window.location.hash.startsWith("#case-")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  return (
    <section className="work" id="work" aria-labelledby="work-h">
      <div className="section-head">
        <h2 id="work-h" className="h2">
          Work I&apos;ve shipped
        </h2>
        {others.length > 0 && (
          <button className="text-link" type="button" aria-expanded={showMore} aria-controls="more-work" onClick={() => setShowMore(!showMore)}>
            {showMore ? "Show fewer projects" : `See ${others.length} more projects`}
          </button>
        )}
      </div>

      <div className="tiles">
        {featured.map((w) => (
          <article className="tile" key={w.id} aria-labelledby={`tile-${w.id}`}>
            <div className="tile-redraw">
              <span className="tile-before hand">
                {w.card!.before}
                <span className="rd-strike rd-strike-still" aria-hidden="true" />
              </span>
              <svg className="tile-arrow" aria-hidden="true" width="14" height="20" viewBox="0 0 14 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 2v15M2 12l5 5 5-5" />
              </svg>
              <span className="tile-after">{w.card!.after}</span>
            </div>
            <h3 className="tile-name" id={`tile-${w.id}`}>
              {shortName(w.id)}
            </h3>
            <p className="tile-result">{w.card!.result}</p>
            <a className="tile-link" href={caseHref(w.id)}>
              Open the case study<span className="visually-hidden">: {shortName(w.id)}</span>
            </a>
          </article>
        ))}
      </div>

      {showMore && (
        <ul className="more" id="more-work">
          {others.map((w) => (
            <li className="more-item" key={w.id}>
              <p className="more-title">{w.title}</p>
              <p className="more-text">{w.summary}</p>
              {w.link && (
                <a className="more-link" href={w.link.url} {...externalProps(w.link.url)}>
                  Case study<span className="visually-hidden">: {w.link.label}</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      )}

      <CaseDrawer order={openId ? workOrdersById[openId] : null} onClose={close} />
    </section>
  );
}

function CaseDrawer({ order, onClose }: { order: WorkOrder | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const booking = bookingHref();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (order && !dialog.open) dialog.showModal();
    if (!order && dialog.open) dialog.close();
  }, [order]);

  function onBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) ref.current?.close();
  }

  const index = order ? featured.findIndex((w) => w.id === order.id) : -1;
  const next = index >= 0 ? featured[(index + 1) % featured.length] : null;
  const subtitle = order?.title.includes(":") ? order.title.split(":").slice(1).join(":").trim() : "";

  return (
    <dialog ref={ref} className="drawer" aria-labelledby="drawer-h" onClose={onClose} onClick={onBackdrop}>
      {order?.card && (
        <div className="drawer-inner">
          <div className="drawer-head">
            <div>
              <h2 id="drawer-h" className="drawer-title">
                {shortName(order.id)}
              </h2>
              {subtitle && <p className="drawer-sub">{subtitle.charAt(0).toUpperCase() + subtitle.slice(1)}</p>}
            </div>
            <button type="button" className="icon-button" aria-label="Close the case study" onClick={() => ref.current?.close()}>
              <Icon name="close" />
            </button>
          </div>

          {order.redraw && (
            <Redraw
              key={order.id}
              stacked
              drawing={{
                sketchTitle: "Before",
                manual: order.redraw.before,
                aiTitle: "After, with AI",
                steps: order.redraw.after.map((label) => ({ label })),
              }}
              label={`${shortName(order.id)}: the work by hand, then the steps that replaced it`}
            />
          )}

          <dl className="drawer-facts">
            {order.result ? (
              <>
                <dt>Result</dt>
                <dd>{order.result.text}</dd>
              </>
            ) : (
              <>
                <dt>Status</dt>
                <dd>{order.stamp}</dd>
              </>
            )}
            <dt>My part</dt>
            <dd>{order.org}</dd>
            {order.stack && (
              <>
                <dt>Built with</dt>
                <dd className="drawer-chips">
                  {order.stack.map((s) => (
                    <span className="drawer-chip" key={s}>
                      {s}
                    </span>
                  ))}
                </dd>
              </>
            )}
          </dl>

          <div className="drawer-foot">
            <a className="btn btn-primary" href={booking} {...externalProps(booking)}>
              Book 20 minutes
            </a>
            {order.link && (
              <a className="text-link" href={order.link.url} {...externalProps(order.link.url)}>
                Visit {order.link.label}
              </a>
            )}
            {next && next.id !== order.id && (
              <a className="text-link drawer-next" href={caseHref(next.id)}>
                Next: {shortName(next.id)}
              </a>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
