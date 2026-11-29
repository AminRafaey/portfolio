const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * Cleans a line the model wrote before it reaches the page.
 * No em dashes (Amin's writing rule), no links (the agent never adds them),
 * no markdown, and a hard length cap.
 */
export function cleanLine(value: string, max: number): string {
  const cleaned = value
    .replace(CONTROL_CHARS, "")
    .replace(/\s*[\u2014\u2013]\s*/g, ", ")
    .replace(/\s*--+\s*/g, ", ")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/[*#`>]+/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/,\s*,/g, ",")
    .trim();
  if (cleaned.length <= max) return cleaned;
  const cut = cleaned.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim();
}

export function stripControl(value: string): string {
  return value.replace(CONTROL_CHARS, "");
}

export function unique<T>(items: T[]): T[] {
  return Array.from(new Set(items));
}
