import assert from "node:assert/strict";
import { test } from "node:test";
import { demoAnswer } from "../src/content/demoAnswers";
import { answerText, saveVideoRequest, saveWorkOrder } from "../src/lib/store";
import type { Trace } from "../src/lib/types";

const trace: Trace = {
  steps: [],
  provider: "openai",
  model: "gpt-6.1-terra",
  ms: 8712,
  tokens: 3251,
  demo: false,
  removed: 0,
  flagged: false,
  fallbackFrom: [],
};

function captureFetch() {
  const calls: { url: string; body: { records: { fields: Record<string, unknown> }[]; typecast: boolean } }[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, body: JSON.parse(String(init.body)) });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  return { calls, restore: () => (globalThis.fetch = original) };
}

test("the answer is stored as readable text", () => {
  const text = answerText(demoAnswer, false);
  assert.ok(text.startsWith("By hand today: open each PDF invoice"));
  assert.match(text, /The workflow\n1\. Invoice arrives: /);
  assert.match(text, /Mismatch\? You decide \(a person decides\)/);
  assert.match(text, /What I'd rule out first/);
});

test("nothing is sent without a token", async () => {
  delete process.env.AIRTABLE_TOKEN;
  const { calls, restore } = captureFetch();
  const saved = await saveWorkOrder({ number: "3888", text: "x", answer: demoAnswer, fallback: false, trace });
  restore();
  assert.equal(saved, false);
  assert.equal(calls.length, 0);
});

test("a work order goes to the Work orders table", async () => {
  process.env.AIRTABLE_TOKEN = "test-token";
  process.env.AIRTABLE_BASE_ID = "appTEST";
  const { calls, restore } = captureFetch();
  const saved = await saveWorkOrder({ number: "3888", text: "We copy leads by hand", answer: demoAnswer, fallback: false, trace });
  restore();
  assert.equal(saved, true);
  assert.equal(calls[0].url, "https://api.airtable.com/v0/appTEST/Work%20orders");
  const fields = calls[0].body.records[0].fields;
  assert.equal(fields["Work order"], "3888");
  assert.equal(fields.Kind, "Problem");
  assert.equal(fields.Provider, "OpenAI");
  assert.equal(fields.Seconds, 8.7);
  assert.equal(calls[0].body.typecast, true);
});

test("a video request goes to the Video requests table", async () => {
  process.env.AIRTABLE_TOKEN = "test-token";
  process.env.AIRTABLE_BASE_ID = "appTEST";
  const { calls, restore } = captureFetch();
  await saveVideoRequest({ email: "a@b.co", name: "", workOrder: "3888", problem: "x" });
  restore();
  assert.equal(calls[0].url, "https://api.airtable.com/v0/appTEST/Video%20requests");
  assert.equal(calls[0].body.records[0].fields.Status, "New");
});
