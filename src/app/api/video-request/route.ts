import { NextResponse } from "next/server";
import { z } from "zod";
import { getClientIp } from "@/lib/guard";
import { checkRateLimit } from "@/lib/limits";
import { saveVideoRequest, storeEnabled } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VideoRequest = z.object({
  email: z
    .string()
    .trim()
    .max(200)
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/),
  name: z.string().trim().max(120).optional().default(""),
  problem: z.string().trim().min(1).max(6000),
  workOrder: z.string().trim().max(12).optional().default(""),
  consent: z.literal(true),
  /** Hidden field. People leave it empty; bots fill it in. */
  website: z.string().optional().default(""),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Send the form as JSON." }, { status: 400 });
  }

  const parsed = VideoRequest.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Add a valid email and tick the box." }, { status: 400 });
  }
  const data = parsed.data;
  if (data.website) return NextResponse.json({ ok: true });

  if (!(await checkRateLimit(getClientIp(req), "video-request", { per10: 3, perDay: 6 }))) {
    return NextResponse.json({ ok: false, error: "Too many requests. Email me instead." }, { status: 429 });
  }

  const webhook = process.env.LEAD_WEBHOOK_URL;
  if (!webhook && !storeEnabled()) {
    return NextResponse.json({ ok: false, error: "Video replies aren't switched on yet. Email me instead." }, { status: 503 });
  }

  // Airtable is the record. The webhook, if set, is for a notification (Slack, email, Zapier).
  const stored = storeEnabled()
    ? await saveVideoRequest({ email: data.email, name: data.name, workOrder: data.workOrder, problem: data.problem })
    : false;

  let notified = false;
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type: "video_reply_request",
          workOrder: data.workOrder,
          email: data.email,
          name: data.name,
          problem: data.problem,
          receivedAt: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(10_000),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Webhook ${res.status}`);
      notified = true;
    } catch (error) {
      console.error(`[video-request] webhook failed: ${(error as Error).message}`);
    }
  }

  if (!stored && !notified) {
    return NextResponse.json({ ok: false, error: "That didn't go through. Email me instead." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
