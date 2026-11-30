import { after, NextResponse } from "next/server";
import { answerWorkOrder } from "@/lib/agent";
import { getClientIp, prepareVisitorText } from "@/lib/guard";
import { checkRateLimit } from "@/lib/limits";
import { saveWorkOrder, storeEnabled } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, code: "invalid", error: "Send your problem as JSON." }, { status: 400 });
  }

  const prepared = prepareVisitorText((body as { text?: unknown } | null)?.text);
  if (!prepared.ok) return NextResponse.json({ ok: false, code: "invalid", error: prepared.error }, { status: 400 });

  // The eval harness sends a token so a full test run isn't rate limited. The daily budget still applies.
  const evalsToken = process.env.EVALS_TOKEN;
  const isEvalRun = Boolean(evalsToken) && req.headers.get("x-evals-token") === evalsToken;

  if (!isEvalRun && !(await checkRateLimit(getClientIp(req), "work-order"))) {
    return NextResponse.json(
      {
        ok: false,
        code: "rate_limited",
        error: "You've sent several work orders in a short time. Try again in a few minutes, or get a video reply.",
      },
      { status: 429 },
    );
  }

  const result = await answerWorkOrder(prepared.text, prepared.flagged);

  // Keep a copy for Amin after the visitor has their answer. Eval runs aren't stored.
  if (result.ok && !isEvalRun && storeEnabled()) {
    const raw = (body as { workOrder?: unknown }).workOrder;
    const number = typeof raw === "string" && /^\d{1,8}$/.test(raw) ? raw : "";
    const text = prepared.text;
    after(() => saveWorkOrder({ number, text, answer: result.answer, fallback: result.fallback, trace: result.trace }));
  }

  return NextResponse.json(result, { status: result.ok ? 200 : 503 });
}
