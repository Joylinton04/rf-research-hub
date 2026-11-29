import React from 'react';
import type { Metadata } from 'next';
import { getPayload } from 'payload';
import config from '@payload-config';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { PageHero } from '@/components/PageHero';
import { GalleryGrid, type GalleryImage } from '@/components/GalleryGrid';
import { imageAlt, imageSrc } from '@/lib/media';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Gallery',
  description:
    'Photographs from the R&S RF & Microwave Research Center at KNUST: antenna design sessions, VNA measurement work and the instrument benches the group builds on.',
  path: '/gallery',
});

export default async function GalleryPage() {
  // Editable in the admin panel at /admin → Collections → Gallery. The
  // collection is `orderable`, so `_order` is the editor-controlled grid order.
  const payload = await getPayload({ config });
  // depth 1 so the `image` upload arrives as a Media doc with a URL and its
  // pixel dimensions — at depth 0 Payload returns a bare id and every tile
  // would render empty.
  const { docs } = await payload.find({
    collection: 'gallery',
    sort: '_order',
    limit: 100,
    depth: 1,
  });

  // Rows whose upload did not come back populated are dropped rather than
  // handed to next/image as an unusable src. `width`/`height` are the original's
  // true pixel size, which is what lets the masonry column reserve the right
  // height before the file arrives, so the layout does not jump as it loads.
  const images: GalleryImage[] = docs.flatMap((row) => {
    const media = typeof row.image === 'object' && row.image ? row.image : null;
    // The largest stored copy; the grid and the viewer both derive their
    // smaller files from it, so nothing is an enlarged 768px file on a sharp
    // screen. sharp skips sizes wider than the source, hence the fallbacks.
    const src = imageSrc(row.image, 'feature') ?? imageSrc(row.image, 'card');

    if (!src || !media?.width || !media?.height) return [];

    return [
      {
        id: row.id,
        src,
        width: media.width,
        height: media.height,
        title: row.title,
        category: row.category,
        description: row.description,
        alt: imageAlt(row.image, row.description),
      },
    ];
  });

  return (
    <>
      <Navbar overlay />

      <main className="flex-grow">
        {/* Unless the editor picks a backdrop for this hero, it is the first
            photograph in the grid's order, so the page needs no file of its
            own in /public. */}
        <PageHero page="gallery" fallbackImage={images[0]?.src} />

        <section
          aria-label="Photographs"
          className="border-b border-outline-variant bg-surface px-6 py-12 lg:px-12 lg:py-20"
        >
          <div className="mx-auto max-w-container-max">
            {images.length > 0 ? (
              <GalleryGrid images={images} />
            ) : (
              <p className="font-body-md text-body-md text-on-surface-variant">
                No photographs have been published yet.
              </p>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
