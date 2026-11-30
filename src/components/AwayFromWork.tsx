import { profile } from "@/content/profile";
import { getAwayPhotos } from "@/lib/away";

/**
 * Photos from life outside work, managed in Airtable. Hidden while profile.showAwayFromWork is
 * false, and until at least one photo is set to show.
 */
export async function AwayFromWork() {
  if (!profile.showAwayFromWork) return null;
  const photos = await getAwayPhotos();
  if (!photos.length) return null;

  return (
    <section id="away" className="section no-print" aria-labelledby="away-h">
      <h2 id="away-h" className="h2">
        When I&apos;m not working
      </h2>
      <div className="away-grid">
        {photos.map((photo) => (
          <figure className="away-item" key={photo.id}>
            {/* The route re-encodes each photo and the CDN caches it, so next/image adds nothing here. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/away/${photo.id}?v=${encodeURIComponent(photo.version)}`}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              loading="lazy"
              decoding="async"
            />
            {photo.caption && <figcaption>{photo.caption}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}
