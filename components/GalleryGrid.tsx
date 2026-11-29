'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GalleryImage {
  /** Row id from the Gallery collection, used as the React key. */
  id: number;
  /** The largest stored copy (`feature`, 1280px wide, where there is one).
   *  next/image derives the smaller files for the grid from it, so a tile on a
   *  high-density screen is never an enlarged 768px file. */
  src: string;
  /** Pixel size of the original. The stored copies are resized on width only,
   *  so this ratio holds for every one of them. */
  width: number;
  height: number;
  title: string;
  /** Groups the photos in the filter bar. Shown as the editor typed it. */
  category: string;
  /** What is in the frame; shown in the viewer. */
  description: string;
  /** Alt text: the editor's wording on the Media row, else the description. */
  alt: string;
}

/** Height a row aims for before it stretches to fill the line, in px. */
const ROW_HEIGHT = 260;

const ALL = 'All';

/**
 * The gallery as justified rows: every photo in a row is the same height and
 * keeps its own shape, and each row fills the full width. Nothing is cropped,
 * so a portrait shot is never cut down to a landscape slot.
 *
 * Done in CSS alone: each tile's flex-basis and flex-grow are proportional to
 * its aspect ratio, so the free space in a line is shared out in a way that
 * keeps their heights equal. A spacer at the end soaks up the last line's free
 * space, so a short last row stays at its natural height instead of blowing
 * one photo up to full width.
 */
export const GalleryGrid = ({ images }: { images: GalleryImage[] }) => {
  // Categories in the order they first appear, with how many photos each has.
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const image of images) counts.set(image.category, (counts.get(image.category) ?? 0) + 1);
    return [...counts];
  }, [images]);

  const [filter, setFilter] = useState(ALL);
  const shown = filter === ALL ? images : images.filter((image) => image.category === filter);

  // Index into `shown` of the photo open in the viewer, or null when closed.
  const [openAt, setOpenAt] = useState<number | null>(null);

  return (
    <>
      {/* Only worth filtering when there is more than one category. */}
      {categories.length > 1 && (
        <nav aria-label="Filter photographs by category" className="-mx-6 mb-8 overflow-x-auto px-6 lg:mx-0 lg:px-0">
          {/* The type size sits on the list, not the buttons: cn() (tailwind-merge)
              reads the custom `text-body-sm` and a colour like `text-primary`
              as the same property and would drop the size. */}
          <ul className="flex min-w-max gap-x-7 border-b border-outline-variant font-body-sm text-body-sm">
            {[[ALL, images.length] as const, ...categories].map(([name, count]) => {
              const active = filter === name;
              return (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => setFilter(name)}
                    aria-pressed={active}
                    className={cn(
                      '-mb-px flex cursor-pointer items-baseline gap-1.5 border-b-2 pb-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary',
                      active
                        ? 'border-secondary font-semibold text-primary'
                        : 'border-transparent text-on-surface-variant hover:text-primary',
                    )}
                  >
                    {name}
                    <span className="tabular-nums text-outline">{count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <ul className="flex flex-wrap gap-x-3 gap-y-8 lg:gap-x-4">
        {shown.map((image, index) => {
          const ratio = image.width / image.height;
          return (
            <li
              key={image.id}
              style={{ flexGrow: ratio, flexBasis: `${ratio * ROW_HEIGHT}px` }}
              className="min-w-0"
            >
              <button
                type="button"
                onClick={() => setOpenAt(index)}
                aria-label={`View larger: ${image.title}`}
                className="group block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                {/* Height follows width at the photo's own ratio. */}
                <span
                  className="relative block overflow-hidden rounded-sm bg-surface-container"
                  style={{ aspectRatio: `${image.width} / ${image.height}` }}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    // A tile is about ROW_HEIGHT tall, a little more once its
                    // row stretches; on phones it runs the full width.
                    sizes={`(min-width: 640px) ${Math.round(ratio * ROW_HEIGHT * 1.4)}px, 100vw`}
                    className="object-cover transition-[filter] duration-300 group-hover:brightness-90"
                  />
                </span>
                <span className="mt-2.5 block font-body-sm text-body-sm font-semibold leading-snug text-primary">
                  {image.title}
                </span>
                {filter === ALL && (
                  <span className="block font-body-sm text-body-sm text-on-surface-variant">
                    {image.category}
                  </span>
                )}
              </button>
            </li>
          );
        })}
        <li aria-hidden className="grow-[1000]" />
      </ul>

      {openAt !== null && shown[openAt] && (
        <Viewer images={shown} index={openAt} onIndex={setOpenAt} onClose={() => setOpenAt(null)} />
      )}
    </>
  );
};

/**
 * Full-screen viewer: the photo as large as the screen allows, its caption
 * beside it on wide screens and below on narrow ones, and a strip of every
 * photo along the bottom to jump between them. Arrow keys and swipes step
 * through; Escape, the close button or a click on the backdrop closes it.
 */
const Viewer = ({
  images,
  index,
  onIndex,
  onClose,
}: {
  images: GalleryImage[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
}) => {
  const image = images[index];
  const dialogRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLOListElement>(null);
  const swipeStart = useRef<number | null>(null);

  const step = useCallback(
    (delta: number) => onIndex((index + delta + images.length) % images.length),
    [index, images.length, onIndex],
  );

  // Focus moves into the dialog on open and back to the tile that opened it on
  // close; the page behind stops scrolling while it is open.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      else if (event.key === 'ArrowRight') step(1);
      else if (event.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, step]);

  // Keep the current thumbnail in view as the photo changes.
  useEffect(() => {
    stripRef.current?.children[index]?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [index]);

  const position = `${index + 1} of ${images.length}`;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${image.title}, photo ${position}`}
      tabIndex={-1}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex flex-col bg-black text-white outline-none"
    >
      <div className="flex items-center justify-between px-4 pt-4 sm:px-6">
        <span className="font-body-sm text-body-sm tabular-nums text-white/60" aria-hidden>
          {position}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="cursor-pointer rounded-full p-2 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:grid-rows-1 lg:gap-8 lg:px-10">
        {/* The photo. Clicks here don't close; a horizontal swipe steps. */}
        <div
          onClick={(event) => event.stopPropagation()}
          onPointerDown={(event) => (swipeStart.current = event.clientX)}
          onPointerUp={(event) => {
            if (swipeStart.current === null) return;
            const distance = event.clientX - swipeStart.current;
            swipeStart.current = null;
            if (Math.abs(distance) > 50) step(distance < 0 ? 1 : -1);
          }}
          className="relative min-h-0 touch-pan-y"
        >
          {/* Fills the area and scales to fit inside it, whatever the photo's
              shape; an intrinsically sized img would stop at the width of
              whichever file the browser picked. */}
          <Image
            key={image.id}
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 1024px) calc(100vw - 22rem), 100vw"
            preload
            className="object-contain"
          />
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous photo"
            className="absolute left-0 top-1/2 hidden -translate-y-1/2 cursor-pointer rounded-full bg-black/40 p-3 transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-white sm:block"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next photo"
            className="absolute right-0 top-1/2 hidden -translate-y-1/2 cursor-pointer rounded-full bg-black/40 p-3 transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-white sm:block"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        <div onClick={(event) => event.stopPropagation()} className="max-w-prose lg:self-end lg:pb-2">
          <p className="font-body-sm text-body-sm text-secondary-fixed-dim">{image.category}</p>
          <h2 className="mt-1 font-headline-sm text-headline-sm text-white">{image.title}</h2>
          <p className="mt-2 font-body-sm text-body-sm leading-relaxed text-white/70">{image.description}</p>
        </div>
      </div>

      <ol
        ref={stripRef}
        onClick={(event) => event.stopPropagation()}
        aria-label="All photos"
        className="flex shrink-0 gap-2 overflow-x-auto px-4 pb-4 sm:px-6 lg:justify-center lg:px-10"
      >
        {images.map((thumb, i) => (
          <li key={thumb.id} className="shrink-0">
            <button
              type="button"
              onClick={() => onIndex(i)}
              aria-label={`Show ${thumb.title}`}
              aria-current={i === index}
              className={cn(
                'relative block h-14 cursor-pointer overflow-hidden rounded-sm transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-16',
                i === index ? 'opacity-100 ring-2 ring-white ring-offset-2 ring-offset-black' : 'opacity-45 hover:opacity-80',
              )}
              style={{ aspectRatio: `${thumb.width} / ${thumb.height}` }}
            >
              <Image src={thumb.src} alt="" fill sizes="110px" className="object-cover" />
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
};
