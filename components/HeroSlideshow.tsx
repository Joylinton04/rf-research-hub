'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils';

// Static imports rather than string paths: Next reads each file's dimensions
// and a tiny blurred preview at build time, so the frame shows a soft version
// of the photo while the full one loads. To add a photo, drop it in
// public/hero_images and add an entry here.
import fieldTestAircraft from '@/public/hero_images/PXL_20261113_124943654.jpg';
import fieldTestBuilding from '@/public/hero_images/PXL_20261113_170817637.jpg';
import mastSetup from '@/public/hero_images/PXL_20261113_170847868.jpg';
import roadsideRadio from '@/public/hero_images/PXL_20261114_161941689.jpg';

interface Slide {
  src: StaticImageData;
  alt: string;
  /** Where the crop is anchored. The frame is landscape and three of the
   *  photos are portrait, so this keeps the people in view. */
  position: string;
}

const slides: Slide[] = [
  {
    src: roadsideRadio,
    alt: 'A handheld two-way radio held up at the roadside during a signal test',
    position: 'center 60%',
  },
  {
    src: fieldTestAircraft,
    alt: 'Researchers running an antenna measurement on the lawn beside a parked aircraft, with a campus building behind them',
    position: 'center',
  },
  {
    src: fieldTestBuilding,
    alt: 'Team members taking field measurements on the grass in front of a multi-storey campus building',
    position: 'center 80%',
  },
  {
    src: mastSetup,
    alt: 'Students driving an antenna mast into the ground while setting up a field test',
    position: 'center 45%',
  },
];

const INTERVAL_MS = 5000;

export const HeroSlideshow = () => {
  const [index, setIndex] = useState(0);
  // Whether the visitor has paused it with the button. Hover and keyboard
  // focus pause it too, but only for as long as they last.
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const go = useCallback(
    (step: number) => setIndex((current) => (current + step + slides.length) % slides.length),
    [],
  );

  // Reduced motion turns autoplay off; the arrows and dots still work.
  const playing = !paused && !hovering && !reducedMotion;

  // Keyed on `index` as well, so a manual change restarts the countdown
  // instead of the next slide arriving a moment later.
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (!document.hidden) go(1);
    }, INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [playing, index, go]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Photos from the group's field work"
      className="group relative aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:h-[calc(80vh-6rem)] overflow-hidden rounded-lg border border-outline-variant bg-primary-container"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHovering(false);
      }}
    >
      {/* Every slide stays mounted and they cross-fade on opacity, so each
          photo is already loaded by the time its turn comes. */}
      {slides.map((slide, i) => (
        <div
          key={slide.src.src}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${slides.length}`}
          aria-hidden={i !== index}
          className={cn(
            'absolute inset-0 transition-opacity duration-1000 ease-in-out motion-reduce:duration-0',
            i === index ? 'opacity-100' : 'opacity-0',
          )}
        >
          <Image
            src={slide.src}
            alt={slide.alt}
            fill
            placeholder="blur"
            preload={i === 0}
            sizes="(min-width: 1280px) 700px, (min-width: 1024px) 58vw, 100vw"
            className="object-cover"
            style={{ objectPosition: slide.position }}
          />
        </div>
      ))}

      {/* Bottom scrim so the controls stay legible over a bright sky or lawn. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/50 to-transparent" />

      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Previous photo"
        className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-white/85 p-2 text-primary opacity-0 shadow-sm transition-opacity hover:bg-white focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white group-hover:opacity-100 max-lg:opacity-100"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Next photo"
        className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-white/85 p-2 text-primary opacity-0 shadow-sm transition-opacity hover:bg-white focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white group-hover:opacity-100 max-lg:opacity-100"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-3">
        <div className="flex items-center gap-2">
          {slides.map((slide, i) => (
            <button
              key={slide.src.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
              className={cn(
                'h-2 cursor-pointer rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
                i === index ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80',
              )}
            />
          ))}
        </div>
        {/* Autoplay must be stoppable (WCAG 2.2.2). Hidden when reduced
            motion has already turned it off. */}
        {!reducedMotion && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
            className="cursor-pointer rounded-full p-1 text-white/90 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
    </section>
  );
};
