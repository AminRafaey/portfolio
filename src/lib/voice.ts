import { MAX_CHARS } from "./guard";

/**
 * Voice input for the try-it field: the visitor records in the browser and the
 * audio is turned into text here with OpenAI's speech-to-text. Nothing is stored:
 * the audio is only sent to the transcription model, and the text goes back into
 * the field, where the visitor checks it before sending.
 */

/** Vercel caps a request body at 4.5 MB. Two minutes of browser audio is well under this. */
export const MAX_AUDIO_BYTES = 4_000_000;
export const MIN_AUDIO_BYTES = 1_000;

const DEFAULT_MODEL = "gpt-transcribe";
/** Tried when the main model isn't available to the account. */
const BACKUP_MODEL = "gpt-4o-transcribe";

/** Helps the model spell the tools people tend to name. It should match the language spoken, so it stays short. */
const CONTEXT =
  "Someone describing work their team still does by hand, or reading out a job post. They may name tools such as QuickBooks, Xero, Shopify, HubSpot, Salesforce, Zendesk, Gmail, Slack, Airtable, Notion, Excel or Google Sheets.";

const FORMATS: [RegExp, string, string][] = [
  [/webm/i, "webm", "audio/webm"],
  [/ogg|opus/i, "ogg", "audio/ogg"],
  [/mp4|m4a|aac/i, "mp4", "audio/mp4"],
  [/mpeg|mp3/i, "mp3", "audio/mpeg"],
  [/wav/i, "wav", "audio/wav"],
  [/flac/i, "flac", "audio/flac"],
];

export function voiceEnabled(): boolean {
  return Boolean(process.env.OPENAI_API_KEY) && process.env.VOICE_INPUT !== "off";
}

/** The file extension the transcription API expects for a browser recording, or null if it isn't one it reads. */
export function audioFormat(type: string): { ext: string; mime: string } | null {
  const found = FORMATS.find(([pattern]) => pattern.test(type));
  return found ? { ext: found[1], mime: found[2] } : null;
}

/** Things speech models sometimes write for silence or a cough. */
const NOT_SPEECH = /^(thank you|thanks for watching|thanks|you|bye|okay|ok)[.!]*$/i;

export function cleanTranscript(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const text = raw.replace(/\s+/g, " ").trim();
  if (!text || NOT_SPEECH.test(text)) return "";
  return text.slice(0, MAX_CHARS);
}

export type TranscribeResult = { ok: true; text: string; model: string } | { ok: false; status: number };

export async function transcribeAudio(audio: Blob, format: { ext: string; mime: string }): Promise<TranscribeResult> {
  const key = process.env.OPENAI_API_KEY ?? "";
  const base = (process.env.OPENAI_TRANSCRIBE_BASE_URL || process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const main = process.env.OPENAI_TRANSCRIBE_MODEL || DEFAULT_MODEL;
  const models = main === BACKUP_MODEL ? [main] : [main, BACKUP_MODEL];
  // A clean content type, without codec details, next to a file name with the right extension.
  const file = new Blob([await audio.arrayBuffer()], { type: format.mime });

  for (const model of models) {
    const body = new FormData();
    body.append("file", file, `speech.${format.ext}`);
    body.append("model", model);
    body.append("prompt", CONTEXT);
    body.append("response_format", "json");

    let res: Response;
    try {
      res = await fetch(`${base}/audio/transcriptions`, {
        method: "POST",
        headers: { authorization: `Bearer ${key}` },
        body,
        signal: AbortSignal.timeout(25_000),
        cache: "no-store",
      });
    } catch (error) {
      console.error("[voice] transcription request failed:", (error as Error).message);
      return { ok: false, status: 504 };
    }

    if (res.ok) {
      const data = (await res.json().catch(() => null)) as { text?: unknown } | null;
      return { ok: true, text: cleanTranscript(data?.text), model };
    }

    const detail = await res.text().catch(() => "");
    console.error(`[voice] ${model} answered ${res.status}: ${detail.slice(0, 300)}`);
    // Only a model the account can't use is worth a second try.
    const modelProblem = [400, 403, 404].includes(res.status) && /model/i.test(detail);
    if (!modelProblem) return { ok: false, status: res.status };
  }
  return { ok: false, status: 502 };
}
