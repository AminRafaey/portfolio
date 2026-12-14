"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "./icons";

/**
 * Speak instead of typing. The browser records, /api/transcribe turns the audio
 * into text, and the text lands in the field for the visitor to check before
 * sending. Nothing is sent until they press Done, and the audio isn't kept.
 */

export type VoiceState = "idle" | "starting" | "recording" | "transcribing";

const MAX_SECONDS = 120;
const MIN_MS = 700;
const TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus", "audio/ogg"];

type Session = {
  stream: MediaStream | null;
  recorder: MediaRecorder | null;
  chunks: Blob[];
  ctx: AudioContext | null;
  raf: number;
  timer: number;
  started: number;
  cancelled: boolean;
};

const noSubscribe = () => () => {};
function canRecord(): boolean {
  return window.isSecureContext && typeof navigator.mediaDevices?.getUserMedia === "function" && typeof MediaRecorder !== "undefined";
}

function pickType(): string | undefined {
  if (typeof MediaRecorder.isTypeSupported !== "function") return undefined;
  return TYPES.find((type) => MediaRecorder.isTypeSupported(type));
}

function extFor(type: string): string {
  if (/webm/i.test(type)) return "webm";
  if (/mp4|m4a|aac/i.test(type)) return "mp4";
  if (/ogg|opus/i.test(type)) return "ogg";
  return "webm";
}

function micError(error: unknown): string {
  const name = (error as { name?: string } | null)?.name;
  if (name === "NotAllowedError" || name === "SecurityError")
    return "Your browser blocked the microphone. Allow it from the address bar, or type instead.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "I couldn't find a microphone. Type it instead.";
  return "The microphone didn't start. Try again, or type instead.";
}

function release(s: Session) {
  cancelAnimationFrame(s.raf);
  window.clearInterval(s.timer);
  s.stream?.getTracks().forEach((track) => track.stop());
  if (s.ctx && s.ctx.state !== "closed") void s.ctx.close().catch(() => {});
}

/** Draws the recent loudness as bars that scroll left, newest on the right. */
function paint(canvas: HTMLCanvasElement | null, levels: number[]) {
  if (!canvas) return;
  const g = canvas.getContext("2d");
  if (!g) return;
  const ratio = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, w, h);
  g.fillStyle = getComputedStyle(canvas).color;
  const bar = 3;
  const step = 6;
  const shown = levels.slice(-Math.floor(w / step));
  shown.forEach((level, i) => {
    const x = w - (shown.length - i) * step;
    const height = Math.max(3, Math.round(level * h));
    const y = (h - height) / 2;
    g.beginPath();
    if (typeof g.roundRect === "function") g.roundRect(x, y, bar, height, 1.5);
    else g.rect(x, y, bar, height);
    g.fill();
  });
}

export function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

type Handlers = { onText: (text: string) => void; onError: (message: string | null) => void };

export function useVoiceInput(handlers: Handlers) {
  const supported = useSyncExternalStore(noSubscribe, canRecord, () => false);
  const [state, setState] = useState<VoiceState>("idle");
  const [seconds, setSeconds] = useState(0);
  const [message, setMessage] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);
  const session = useRef<Session | null>(null);
  const latest = useRef(handlers);

  useEffect(() => {
    latest.current = handlers;
  });

  // Let go of the microphone if the field goes away mid-recording.
  useEffect(
    () => () => {
      const s = session.current;
      if (!s) return;
      s.cancelled = true;
      release(s);
    },
    [],
  );

  useEffect(() => {
    if (state === "recording") doneRef.current?.focus();
  }, [state]);

  useEffect(() => {
    if (!message) return;
    const id = window.setTimeout(() => setMessage(""), 5000);
    return () => window.clearTimeout(id);
  }, [message]);

  function meter(s: Session) {
    const ctx = s.ctx;
    if (!ctx || !s.stream) return;
    try {
      void ctx.resume?.();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      ctx.createMediaStreamSource(s.stream).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      const levels: number[] = [];
      let last = 0;
      const tick = (now: number) => {
        s.raf = requestAnimationFrame(tick);
        if (now - last < 45) return;
        last = now;
        analyser.getByteTimeDomainData(samples);
        let sum = 0;
        for (let i = 0; i < samples.length; i++) {
          const x = (samples[i] - 128) / 128;
          sum += x * x;
        }
        levels.push(Math.min(1, Math.sqrt(sum / samples.length) * 5));
        if (levels.length > 240) levels.shift();
        paint(canvasRef.current, levels);
      };
      s.raf = requestAnimationFrame(tick);
    } catch {
      // The meter is a nicety; recording works without it.
    }
  }

  async function finish(s: Session) {
    const duration = Date.now() - s.started;
    release(s);
    if (session.current === s) session.current = null;
    if (s.cancelled) {
      setState("idle");
      return;
    }
    if (duration < MIN_MS || s.chunks.length === 0) {
      setState("idle");
      latest.current.onError("That was too short. Press the mic, speak, then press Done.");
      return;
    }
    const type = s.recorder?.mimeType || s.chunks[0].type || "audio/webm";
    setState("transcribing");
    try {
      const body = new FormData();
      body.append("audio", new Blob(s.chunks, { type }), `speech.${extFor(type)}`);
      const res = await fetch("/api/transcribe", { method: "POST", body });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; text?: string; error?: string } | null;
      if (!data?.ok) latest.current.onError(data?.error ?? "I couldn't turn that into text. Try again, or type it.");
      else if (!data.text) latest.current.onError("I didn't catch any words. Try again, a little closer to the mic.");
      else {
        latest.current.onText(data.text);
        setMessage("Added what you said. Check it, then press Redraw it.");
      }
    } catch {
      latest.current.onError("That didn't go through. Check your connection and try again.");
    } finally {
      setState("idle");
    }
  }

  function stopSession(s: Session) {
    if (!s.recorder || s.recorder.state === "inactive") return;
    window.clearInterval(s.timer);
    setState("transcribing");
    s.recorder.stop();
  }

  async function start() {
    if (state !== "idle" || session.current) return;
    latest.current.onError(null);
    // Made inside the click, so Safari lets the level meter run.
    let ctx: AudioContext | null = null;
    try {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      ctx = Ctx ? new Ctx() : null;
    } catch {
      ctx = null;
    }
    const s: Session = { stream: null, recorder: null, chunks: [], ctx, raf: 0, timer: 0, started: 0, cancelled: false };
    session.current = s;
    setSeconds(0);
    setState("starting");

    try {
      s.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch (error) {
      release(s);
      if (session.current === s) session.current = null;
      setState("idle");
      if (!s.cancelled) latest.current.onError(micError(error));
      return;
    }
    if (s.cancelled) {
      release(s);
      return;
    }

    const type = pickType();
    try {
      s.recorder = new MediaRecorder(s.stream, type ? { mimeType: type, audioBitsPerSecond: 32_000 } : { audioBitsPerSecond: 32_000 });
    } catch {
      release(s);
      session.current = null;
      setState("idle");
      latest.current.onError("This browser can't record audio. Type it instead.");
      return;
    }
    s.recorder.ondataavailable = (event) => {
      if (event.data.size) s.chunks.push(event.data);
    };
    s.recorder.onstop = () => void finish(s);
    s.recorder.start(250);
    s.started = Date.now();
    meter(s);
    s.timer = window.setInterval(() => {
      const secs = Math.floor((Date.now() - s.started) / 1000);
      setSeconds(secs);
      if (secs >= MAX_SECONDS) stopSession(s);
    }, 250);
    setState("recording");
  }

  function stop() {
    if (session.current) stopSession(session.current);
  }

  function cancel() {
    const s = session.current;
    if (!s) return;
    s.cancelled = true;
    if (s.recorder && s.recorder.state !== "inactive") {
      s.recorder.stop();
      return;
    }
    release(s);
    session.current = null;
    setState("idle");
  }

  const announcement =
    state === "recording"
      ? "Recording. Press Done when you've finished."
      : state === "transcribing"
        ? "Writing down what you said."
        : message;

  return { supported, state, seconds, active: state !== "idle", announcement, canvasRef, doneRef, start, stop, cancel };
}

export type Voice = ReturnType<typeof useVoiceInput>;

export function MicButton({ voice, disabled }: { voice: Voice; disabled?: boolean }) {
  if (!voice.supported) return null;
  return (
    <button
      type="button"
      className="mic-button"
      onClick={() => void voice.start()}
      disabled={disabled || voice.active}
      aria-label="Speak instead of typing"
      title="Speak instead of typing"
    >
      <Icon name="mic" size={22} />
    </button>
  );
}

export function VoiceBar({ voice }: { voice: Voice }) {
  const busy = voice.state === "transcribing";
  const waiting = voice.state === "starting";
  return (
    <div
      className={`voice${busy ? " voice-busy" : ""}`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !busy) {
          event.preventDefault();
          voice.cancel();
        }
      }}
    >
      <span className="voice-dot" aria-hidden="true" />
      <span className="voice-status">{busy ? "Writing it down" : waiting ? "Waiting for the mic" : "Listening"}</span>
      <canvas ref={voice.canvasRef} className="voice-wave" aria-hidden="true" />
      <span className="voice-time" aria-hidden="true">
        {clock(voice.seconds)}
      </span>
      <button type="button" className="voice-cancel" onClick={voice.cancel} disabled={busy} aria-label="Cancel recording" title="Cancel">
        <Icon name="close" size={18} />
      </button>
      <button
        ref={voice.doneRef}
        type="button"
        className="btn btn-primary voice-done"
        onClick={voice.stop}
        disabled={busy || waiting}
        aria-busy={busy}
      >
        <Icon name="check" size={18} />
        Done
      </button>
    </div>
  );
}
