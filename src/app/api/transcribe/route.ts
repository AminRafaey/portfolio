import { NextResponse } from "next/server";
import { getClientIp } from "@/lib/guard";
import { checkRateLimit } from "@/lib/limits";
import { audioFormat, MAX_AUDIO_BYTES, MIN_AUDIO_BYTES, transcribeAudio, voiceEnabled } from "@/lib/voice";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

function fail(status: number, code: string, error: string) {
  return NextResponse.json({ ok: false, code, error }, { status });
}

export async function POST(req: Request) {
  if (!voiceEnabled()) return fail(503, "unavailable", "Voice isn't available right now. Type it instead.");

  // Only this site's own page records audio.
  const origin = req.headers.get("origin");
  if (origin) {
    let sameHost = false;
    try {
      sameHost = new URL(origin).host === req.headers.get("host");
    } catch {}
    if (!sameHost) return fail(403, "forbidden", "Record from the site itself.");
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail(400, "invalid", "Send the recording as a file.");
  }
  const audio = form.get("audio");
  if (!(audio instanceof Blob)) return fail(400, "invalid", "Send the recording as a file.");
  if (audio.size < MIN_AUDIO_BYTES) return fail(400, "too_short", "That was too short. Press the mic, speak, then press Done.");
  if (audio.size > MAX_AUDIO_BYTES) return fail(413, "too_long", "That recording is too long. Keep it under two minutes.");
  const format = audioFormat(audio.type);
  if (!format) return fail(415, "format", "Your browser recorded in a format I can't read. Type it instead.");

  // Per visitor, and a ceiling for the whole site so the speech model's cost stays small.
  const ip = getClientIp(req);
  const allowed =
    (await checkRateLimit(ip, "transcribe", { per10: 10, perDay: 40 })) &&
    (await checkRateLimit("site", "transcribe-all", { per10: 120, perDay: 600 }));
  if (!allowed) return fail(429, "rate_limited", "You've recorded a lot in a short time. Type it instead, or try again later.");

  const result = await transcribeAudio(audio, format);
  if (!result.ok) return fail(502, "failed", "I couldn't turn that into text. Try again, or type it.");
  return NextResponse.json({ ok: true, text: result.text });
}
