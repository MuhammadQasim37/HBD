'use client';

import { useState } from 'react';
import { useCelebration } from '@/components/celebration-provider';
import { Reveal } from '@/components/reveal';
import { SectionHeading } from '@/components/section-heading';
import { SECTION_IDS } from '@/lib/defaults';

export function ReasonsSection() {
  const { state, audio } = useCelebration();
  const [flipped, setFlipped] = useState<ReadonlySet<number>>(new Set());

  const toggle = (index: number) => {
    const next = new Set(flipped);
    if (next.has(index)) {
      next.delete(index);
    } else {
      next.add(index);
      audio.playStarHarp(index);
    }
    setFlipped(next);
  };

  return (
    <Reveal id={SECTION_IDS.reasons} className="space-y-6">
      <SectionHeading eyebrow="Little Truths" title="Why You Are So Special">
        Tap a card to turn it over.
      </SectionHeading>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {state.reasons.map((reason, index) => (
          <button
            key={`${index}-${reason}`}
            type="button"
            aria-pressed={flipped.has(index)}
            onClick={() => toggle(index)}
            className="flip-card cursor-pointer"
          >
            <span className="flip-inner">
              <span className="flip-face flip-front">
                <span className="text-3xl" aria-hidden="true">
                  💌
                </span>
                <span className="mt-2 font-cinzel text-xs tracking-[0.2em] text-liquidGold">NO. {index + 1}</span>
              </span>
              <span className="flip-face flip-back">
                <span className="font-serif text-base font-semibold italic leading-snug sm:text-lg">{reason}</span>
              </span>
            </span>
          </button>
        ))}
      </div>
    </Reveal>
  );
}
