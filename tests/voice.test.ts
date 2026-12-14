import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { audioFormat, cleanTranscript, transcribeAudio } from "../src/lib/voice";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  delete process.env.OPENAI_TRANSCRIBE_MODEL;
  delete process.env.OPENAI_TRANSCRIBE_BASE_URL;
});

test("browser recording types map to files the transcription API reads", () => {
  assert.deepEqual(audioFormat("audio/webm;codecs=opus"), { ext: "webm", mime: "audio/webm" });
  assert.deepEqual(audioFormat("audio/mp4"), { ext: "mp4", mime: "audio/mp4" });
  assert.deepEqual(audioFormat("audio/ogg;codecs=opus"), { ext: "ogg", mime: "audio/ogg" });
  assert.equal(audioFormat("image/png"), null);
  assert.equal(audioFormat(""), null);
});

test("transcripts are tidied, and silence fillers come back empty", () => {
  assert.equal(cleanTranscript("  We copy   orders\ninto a sheet. "), "We copy orders into a sheet.");
  assert.equal(cleanTranscript("Thank you."), "");
  assert.equal(cleanTranscript("you"), "");
  assert.equal(cleanTranscript(42), "");
  assert.equal(cleanTranscript("a".repeat(7000)).length, 6000);
});

function recordCalls(responses: Response[]) {
  const calls: { url: string; form: FormData }[] = [];
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), form: init?.body as FormData });
    return responses.shift() ?? new Response("{}", { status: 500 });
  }) as typeof fetch;
  return calls;
}

const audio = new Blob([new Uint8Array(2000)], { type: "audio/webm;codecs=opus" });
const webm = { ext: "webm", mime: "audio/webm" };

test("sends the recording to gpt-transcribe with a named file and context", async () => {
  process.env.OPENAI_TRANSCRIBE_BASE_URL = "http://stt.test/v1/";
  const calls = recordCalls([Response.json({ text: " We type invoices into Xero. " })]);
  const result = await transcribeAudio(audio, webm);
  assert.deepEqual(result, { ok: true, text: "We type invoices into Xero.", model: "gpt-transcribe" });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "http://stt.test/v1/audio/transcriptions");
  const file = calls[0].form.get("file") as File;
  assert.equal(file.name, "speech.webm");
  assert.equal(file.type, "audio/webm");
  assert.equal(calls[0].form.get("model"), "gpt-transcribe");
  assert.match(String(calls[0].form.get("prompt")), /by hand/);
});

test("tries the backup model only when the main model isn't available", async () => {
  const calls = recordCalls([
    new Response(JSON.stringify({ error: { message: "The model `gpt-transcribe` does not exist" } }), { status: 404 }),
    Response.json({ text: "Refund emails by hand." }),
  ]);
  const result = await transcribeAudio(audio, webm);
  assert.deepEqual(result, { ok: true, text: "Refund emails by hand.", model: "gpt-4o-transcribe" });
  assert.equal(calls[1].form.get("model"), "gpt-4o-transcribe");
});

test("other failures don't retry", async () => {
  const calls = recordCalls([new Response("rate limited", { status: 429 })]);
  assert.deepEqual(await transcribeAudio(audio, webm), { ok: false, status: 429 });
  assert.equal(calls.length, 1);
});
