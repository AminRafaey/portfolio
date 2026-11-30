import sharp from "sharp";
import { profile } from "@/content/profile";
import { firstImage } from "@/lib/away";
import { airtableConfig, TABLES } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const notFound = () => new Response("Not found", { status: 404 });

/**
 * Serves a photo from the "Away from work" table. Airtable's own file links expire after a
 * couple of hours, so the page points here instead. Every photo is re-encoded, which also
 * drops its metadata, including any location a phone saved in it. The CDN keeps a copy.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = airtableConfig();
  if (!profile.showAwayFromWork || !c || !/^rec[A-Za-z0-9]{14}$/.test(id)) return notFound();

  try {
    const res = await fetch(`${c.api}/${c.base}/${encodeURIComponent(TABLES.away)}/${id}`, {
      headers: { authorization: `Bearer ${c.token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) return notFound();
    const record = (await res.json()) as { fields?: Record<string, unknown> };
    const fields = record.fields ?? {};
    const image = fields.Show ? firstImage(fields) : null;
    if (!image) return notFound();

    const file = await fetch(image.thumbnails?.full?.url ?? image.url, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
    if (!file.ok) return new Response("Couldn't load the photo", { status: 502 });

    const output = await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize({ width: 1000, height: 1250, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();

    return new Response(new Uint8Array(output), {
      headers: {
        "content-type": "image/jpeg",
        "cache-control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch (error) {
    console.error(`[away] ${id}: ${(error as Error).message}`);
    return new Response("Couldn't load the photo", { status: 502 });
  }
}
