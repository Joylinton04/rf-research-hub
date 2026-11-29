'use client';

import React, { useEffect, useRef, useState } from 'react';

interface TypewriterProps {
  text: string;
  /** Milliseconds per character. */
  speed?: number;
  /** Milliseconds before the first character appears. */
  delay?: number;
  /** How long the caret keeps blinking once the text is complete. */
  caretLinger?: number;
  /** Called once, when the last character is on screen. */
  onComplete?: () => void;
  className?: string;
}

/**
 * Types `text` out one character at a time with a blinking caret.
 *
 * The whole string is always laid out: the part not yet typed is rendered
 * transparent rather than omitted, so every line break is fixed from the
 * start and nothing reflows as the text grows. Screen readers and crawlers get
 * the full text at once from the sr-only copy; the animated copy is hidden from
 * them. With reduced motion the text appears complete and no caret is drawn.
 */
export const Typewriter = ({
  text,
  speed = 65,
  delay = 500,
  caretLinger = 2500,
  onComplete,
  className,
}: TypewriterProps) => {
  const [count, setCount] = useState(0);
  const [showCaret, setShowCaret] = useState(true);

  // Held in a ref so a new callback from the parent does not restart typing.
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    // A different `text` remounts the component (it is keyed on it by the
    // caller), so the count never needs resetting here.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let interval: number | undefined;
    let hideCaret: number | undefined;

    const start = window.setTimeout(() => {
      if (reduced) {
        setCount(text.length);
        setShowCaret(false);
        onCompleteRef.current?.();
        return;
      }
      let typed = 0;
      interval = window.setInterval(() => {
        typed += 1;
        setCount(typed);
        if (typed >= text.length) {
          window.clearInterval(interval);
          onCompleteRef.current?.();
          hideCaret = window.setTimeout(() => setShowCaret(false), caretLinger);
        }
      }, speed);
    }, reduced ? 0 : delay);

    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
      window.clearTimeout(hideCaret);
    };
  }, [text, speed, delay, caretLinger]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.slice(0, count)}
        {showCaret && (
          <span className="relative">
            {/* Zero-width anchor so the caret takes no space in the line. */}
            <span className="absolute -left-px top-[calc(0.1em+6px)] h-[0.85em] w-[3px] animate-caret bg-secondary" />
          </span>
        )}
        <span className="text-transparent">{text.slice(count)}</span>
      </span>
    </span>
  );
};
