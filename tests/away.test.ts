import assert from "node:assert/strict";
import { test } from "node:test";
import { getAwayPhotos, toAwayPhoto } from "../src/lib/away";

const image = {
  id: "attPhoto1",
  url: "https://example.com/full.jpg",
  type: "image/jpeg",
  width: 960,
  height: 1280,
  thumbnails: { full: { url: "https://example.com/thumb.jpg", width: 960, height: 1280 } },
};

test("a row shows only when Show is ticked and it has an image", () => {
  assert.equal(toAwayPhoto({ id: "rec1", fields: { Photo: [image] } }), null);
  assert.equal(toAwayPhoto({ id: "rec1", fields: { Show: true } }), null);
  assert.equal(toAwayPhoto({ id: "rec1", fields: { Show: true, Photo: [{ ...image, type: "application/pdf" }] } }), null);
  const photo = toAwayPhoto({ id: "rec1", fields: { Show: true, Photo: [image], Caption: " With my little one " } });
  assert.deepEqual(photo, { id: "rec1", version: "attPhoto1", caption: "With my little one", alt: "With my little one", width: 960, height: 1280 });
});

test("alt text wins over the caption for screen readers", () => {
  const photo = toAwayPhoto({ id: "rec1", fields: { Show: true, Photo: [image], Caption: "Hi", "Alt text": "Amin in the mountains" } });
  assert.equal(photo?.alt, "Amin in the mountains");
});

test("without a token the section stays hidden", async () => {
  delete process.env.AIRTABLE_TOKEN;
  assert.deepEqual(await getAwayPhotos(), []);
});
