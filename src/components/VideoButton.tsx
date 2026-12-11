"use client";

import { useRef, useState, type MouseEvent } from "react";
import avatar from "@/assets/amin-avatar-120.jpg";
import { Icon } from "./icons";
import { bookingHref, externalProps } from "./links";

type Video = { url: string; title: string; label: string };

/** Loom and YouTube share links play in a frame only through their embed address. */
export function embedUrl(url: string): string {
  const loom = url.match(/loom\.com\/(?:share|embed)\/([a-z0-9]+)/i);
  if (loom) return `https://www.loom.com/embed/${loom[1]}?hide_owner=true&hide_share=true&hideEmbedTopBar=true`;
  const youtube = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/);
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}?rel=0`;
  return url;
}

/** The video under the headline. It loads and plays only when someone presses it. */
export function VideoButton({ video, onTry }: { video: Video; onTry: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const booking = bookingHref();

  function show() {
    setOpen(true);
    ref.current?.showModal();
  }

  function onBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) ref.current?.close();
  }

  return (
    <>
      <button type="button" className="video-button" onClick={show}>
        <span className="video-thumb">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={avatar.src} alt="" width={76} height={50} />
          <span className="video-play">
            <Icon name="play" size={14} />
          </span>
        </span>
        <span className="video-label">{video.label}</span>
      </button>

      <dialog ref={ref} className="video-dialog" aria-labelledby="video-h" onClose={() => setOpen(false)} onClick={onBackdrop}>
        <div className="video-inner">
          <div className="video-head">
            <h2 id="video-h" className="video-title">
              {video.title}
            </h2>
            <button type="button" className="icon-button icon-button-light" aria-label="Close the video" onClick={() => ref.current?.close()}>
              <Icon name="close" />
            </button>
          </div>
          <div className="video-frame">
            {open && (
              <iframe
                src={embedUrl(video.url)}
                title={video.title}
                allow="fullscreen; picture-in-picture"
                allowFullScreen
              />
            )}
          </div>
          <div className="video-foot">
            <p className="video-note">It plays only when you press play.</p>
            <div className="video-actions">
              <button
                type="button"
                className="btn btn-outline-light"
                onClick={() => {
                  ref.current?.close();
                  onTry();
                }}
              >
                Try it with your task
              </button>
              <a className="btn btn-light" href={booking} {...externalProps(booking)}>
                Book 20 minutes
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
