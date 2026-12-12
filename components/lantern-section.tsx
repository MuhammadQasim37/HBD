'use client';

import { useState, type FormEvent } from 'react';
import { useCelebration } from '@/components/celebration-provider';
import { Reveal } from '@/components/reveal';
import { SectionHeading } from '@/components/section-heading';
import { LIMITS, SECTION_IDS } from '@/lib/defaults';

const STARTER_WISHES = [
  { text: 'Infinite Joy & Wonder', tone: 'border-liquidGold/25 bg-liquidGold/10 text-liquidGold/90' },
  { text: 'Every Dream Realized', tone: 'border-roseChampagne/25 bg-roseChampagne/10 text-roseChampagne/90' },
  { text: 'Radiant Health & Peace', tone: 'border-liquidGold/25 bg-liquidGold/10 text-liquidGold/90' },
] as const;

/**
 * Sends the wish to our own API route, which forwards it to an optional
 * n8n / Make.com webhook (see README). Failures never interrupt the ritual.
 */
async function forwardWish(wish: string, recipient: string): Promise<void> {
  try {
    await fetch('/api/wishes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wish, recipient }),
    });
  } catch {
    // Offline or no server: the lantern still floats up on screen.
  }
}

export function LanternSection() {
  const { state, audio, fx, toast } = useCelebration();
  const [wish, setWish] = useState('');
  const [sent, setSent] = useState<string[]>([]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = wish.trim();
    if (!trimmed) return;

    fx.lantern(trimmed);
    audio.playChimeCascade();
    toast('Your silk sky lantern is ascending into the stars! 🏮');
    setSent((current) => [trimmed, ...current]);
    setWish('');
    void forwardWish(trimmed, state.recipient);
  };

  return (
    <Reveal id={SECTION_IDS.lanterns}>
      <div className="couture-glass space-y-6 rounded-3xl p-5 text-center sm:p-12">
        <SectionHeading eyebrow="Act V • Lanterns of December" title="Release a Silk Sky Lantern">
          Inscribe a birthday blessing, dream, or secret wish onto a glowing golden silk lantern and send it ascending
          into the midnight starfield.
        </SectionHeading>

        <form onSubmit={handleSubmit} className="mx-auto flex max-w-lg flex-col gap-3 pt-1 sm:flex-row">
          <label htmlFor="lanternWish" className="sr-only">
            Your wish
          </label>
          <input
            id="lanternWish"
            type="text"
            value={wish}
            onChange={(event) => setWish(event.target.value)}
            maxLength={LIMITS.wish}
            placeholder="Write a wish to send skyward..."
            required
            className="touch-target flex-1 rounded-full border border-liquidGold/35 bg-obsidian/90 px-5 py-3.5 text-pearl outline-none transition placeholder:text-pearl/40 focus:border-liquidGold"
          />
          <button
            type="submit"
            className="btn-gold-luxury touch-target w-full cursor-pointer whitespace-nowrap rounded-full px-7 py-3.5 text-sm font-semibold sm:w-auto sm:text-base"
          >
            Release Lantern 🏮
          </button>
        </form>

        <ul className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-2 pt-2">
          {sent.map((text, index) => (
            <li
              key={`${index}-${text}`}
              className="rounded-full border border-liquidGold/45 bg-liquidGold/15 px-3.5 py-1.5 text-xs text-liquidGold"
            >
              🏮 {text}
            </li>
          ))}
          {STARTER_WISHES.map((item) => (
            <li key={item.text} className={`rounded-full border px-3.5 py-1.5 text-xs ${item.tone}`}>
              🏮 {item.text}
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}
