import { airtableConfig, TABLES } from "./store";

/**
 * Photos for "When I'm not working", kept in the Airtable table "Away from work".
 * A row shows on the site when Show is ticked and Photo holds an image. Order sorts them.
 * The token needs data.records:read for this. Without it the section is hidden.
 */
export type AwayPhoto = { id: string; version: string; caption: string; alt: string; width: number; height: number };

type Thumbnail = { url: string; width: number; height: number };
export type Attachment = {
  id?: string;
  url: string;
  type?: string;
  width?: number;
  height?: number;
  thumbnails?: { small?: Thumbnail; large?: Thumbnail; full?: Thumbnail };
};

export function firstImage(fields: Record<string, unknown>): Attachment | null {
  const list = Array.isArray(fields.Photo) ? (fields.Photo as Attachment[]) : [];
  return list.find((a) => typeof a?.url === "string" && (a.type ?? "image/").startsWith("image/")) ?? null;
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export function toAwayPhoto(record: { id: string; fields: Record<string, unknown> }): AwayPhoto | null {
  const image = firstImage(record.fields);
  if (!image || !record.fields.Show) return null;
  const caption = text(record.fields.Caption);
  return {
    id: record.id,
    // Changes when the photo in the row is replaced, so browsers and the CDN fetch the new one.
    version: image.id ?? image.url.length.toString(36),
    caption,
    alt: text(record.fields["Alt text"]) || caption,
    width: image.width ?? 1200,
    height: image.height ?? 1500,
  };
}

export async function getAwayPhotos(): Promise<AwayPhoto[]> {
  const c = airtableConfig();
  if (!c) return [];
  const params = new URLSearchParams({ filterByFormula: "{Show}", pageSize: "12" });
  params.append("sort[0][field]", "Order");
  params.append("sort[0][direction]", "asc");
  try {
    const res = await fetch(`${c.api}/${c.base}/${encodeURIComponent(TABLES.away)}?${params}`, {
      headers: { authorization: `Bearer ${c.token}` },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) {
      console.error(`[away] Airtable ${res.status}`);
      return [];
    }
    const data = (await res.json()) as { records?: { id: string; fields: Record<string, unknown> }[] };
    return (data.records ?? []).map(toAwayPhoto).filter((p): p is AwayPhoto => p !== null);
  } catch (error) {
    console.error(`[away] ${(error as Error).message}`);
    return [];
  }
}
