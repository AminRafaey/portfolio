"use client";

import { useId, useState, type FormEvent } from "react";
import { profile } from "@/content/profile";
import { emailWorkOrderHref } from "./links";

type Status = "idle" | "sending" | "sent" | "error";

export function VideoReplyForm({ workOrderNumber, problem }: { workOrderNumber: string; problem: string }) {
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setStatus("sending");
    try {
      const res = await fetch("/api/video-request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          name: form.get("name"),
          consent: form.get("consent") === "on",
          website: form.get("website"),
          problem,
          workOrder: workOrderNumber,
        }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!data.ok) throw new Error(data.error || "That didn't go through.");
      setStatus("sent");
    } catch (err) {
      setError((err as Error).message);
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <p className="form-status" role="status">
        Sent. I&apos;ll record your reply and email it within one working day.
      </p>
    );
  }

  return (
    <form className="video-form" onSubmit={submit} noValidate={false}>
      <div className="field">
        <label className="field-label" htmlFor={`${id}-email`}>
          Your email
        </label>
        <input className="field-input" id={`${id}-email`} name="email" type="email" autoComplete="email" required />
      </div>
      <div className="field">
        <label className="field-label" htmlFor={`${id}-name`}>
          Your name (optional)
        </label>
        <input className="field-input" id={`${id}-name`} name="name" type="text" autoComplete="name" />
      </div>
      <div className="honeypot" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Leave this empty</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="check">
        <input className="check-box" name="consent" type="checkbox" required />
        <span>Email me my video reply about this work order.</span>
      </label>
      <button className="btn btn-primary btn-block" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending" : "Send my work order"}
      </button>
      {status === "error" && (
        <p className="error-note" role="alert">
          {error}{" "}
          <a href={emailWorkOrderHref(workOrderNumber, problem)}>Email {profile.email}</a>
        </p>
      )}
    </form>
  );
}
