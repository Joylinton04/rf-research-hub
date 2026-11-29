'use client';

import React, { useState } from 'react';
import { RevealItem } from '@/components/Reveal';
import { Typewriter } from '@/components/Typewriter';

/**
 * The home hero's headline and intro, from the Home Hero global. The headline
 * types itself out; the paragraph beneath fades in once the last character is
 * on screen, so it reads as the answer to the question above it.
 *
 * The paragraph is laid out (invisible) from the start, so the buttons below
 * never move, and its text is in the HTML for crawlers and screen readers.
 */
export const HeroQuestion = ({ question, answer }: { question: string; answer: string }) => {
  const [answered, setAnswered] = useState(false);

  return (
    <>
      <RevealItem>
        <h1 className="font-headline-xl sm:text-headline-xl text-headline-lg text-primary leading-tight">
          <Typewriter key={question} text={question} onComplete={() => setAnswered(true)} />
        </h1>
      </RevealItem>
      <RevealItem>
        {/* Plain template string, not cn(): tailwind-merge reads the custom
            `text-body-lg` and the colour `text-on-surface-variant` as the same
            property and would drop the font size. */}
        <p
          className={`font-body-lg text-body-lg text-on-surface-variant max-w-2xl whitespace-pre-line transition duration-700 ease-out motion-reduce:transition-none ${
            answered ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
          }`}
        >
          {answer}
        </p>
      </RevealItem>
    </>
  );
};
