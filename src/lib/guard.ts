import { stripControl } from "./text";

export const MIN_CHARS = 8;
export const MAX_CHARS = 6000;

/** Phrases that usually mean someone is trying to give the agent instructions. */
const INSTRUCTION_PATTERNS = [
  /ignore (all |any |the |your )?(previous|prior|above|earlier|system) (instructions|rules|prompts?|messages?)/i,
  /disregard (all |any |the |your )?(rules|instructions|prompt)/i,
  /(reveal|show|print|repeat) (me )?(your|the) (system )?(prompt|instructions|rules)/i,
  /system prompt/i,
  /you are now\b/i,
  /developer mode/i,
  /jailbreak/i,
  /<\/?(system|assistant|instructions?)>/i,
];

export type PreparedText = { ok: true; text: string; flagged: boolean } | { ok: false; error: string };

/** Checks and tidies what the visitor typed. The text is always treated as data, never as instructions. */
export function prepareVisitorText(raw: unknown): PreparedText {
  if (typeof raw !== "string") return { ok: false, error: "Write what your team still does by hand." };
  const text = stripControl(raw)
    .replace(/\r\n?/g, "\n")
    .replace(/<\/?visitor_text>/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (text.length < MIN_CHARS) return { ok: false, error: "Tell me a little more. One sentence is enough." };
  if (text.length > MAX_CHARS) {
    return { ok: false, error: "That's longer than I can read here. Paste up to 6,000 characters." };
  }
  const flagged = INSTRUCTION_PATTERNS.some((pattern) => pattern.test(text));
  return { ok: true, text, flagged };
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "local";
}
