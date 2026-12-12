'use client';

import { useEffect, useState } from 'react';
import { useCelebration } from '@/components/celebration-provider';
import { SECTION_IDS } from '@/lib/defaults';

interface TimeLeft {
  days: number;
  hours: number;
  mins: number;
  secs: number;
}

function getTimeLeft(now: Date): TimeLeft {
  let target = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
  if (now > target) target = new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0);
  const diff = Math.max(0, target.getTime() - now.getTime());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    mins: Math.floor((diff / 60_000) % 60),
    secs: Math.floor((diff / 1000) % 60),
  };
}

function isDecember25(now: Date): boolean {
  return now.getMonth() === 11 && now.getDate() === 25;
}

const pad = (value: number): string => String(value).padStart(2, '0');

function CountdownCrest() {
  const { state, previewDec25 } = useCelebration();
  // `null` until mounted, so the server and first client render match.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (previewDec25 || (now && isDecember25(now))) {
    return (
      <div className="couture-glass rounded-2xl border border-liquidGold/50 px-6 py-4 text-center">
        <p className="mb-1 font-cinzel text-xs uppercase tracking-[0.25em] text-roseChampagne">
          ✦ The Celestial Moment Has Arrived ✦
        </p>
        <p className="font-serif text-xl font-semibold italic text-liquidGold sm:text-2xl">
          Today is December 25th — Happy Birthday, {state.recipient}!
        </p>
      </div>
    );
  }

  const left = now ? getTimeLeft(now) : null;
  const cells: { label: string; value: string; tone: string }[] = [
    { label: 'Days', value: left ? pad(left.days) : '--', tone: 'text-liquidGold' },
    { label: 'Hours', value: left ? pad(left.hours) : '--', tone: 'text-pearl' },
    { label: 'Mins', value: left ? pad(left.mins) : '--', tone: 'text-pearl' },
    { label: 'Secs', value: left ? pad(left.secs) : '--', tone: 'text-roseChampagne' },
  ];

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-4" role="timer" aria-label="Countdown to December 25">
      {cells.map((cell) => (
        <div key={cell.label} className="couture-glass rounded-2xl px-2 py-3 text-center">
          <div className={`font-cinzel text-xl font-bold sm:text-3xl ${cell.tone}`}>{cell.value}</div>
          <div className="mt-0.5 text-[10px] uppercase tracking-widest text-pearl/60">{cell.label}</div>
        </div>
      ))}
    </div>
  );
}

export function HeroSection() {
  const { state, audio, ensureSound, fx, reducedMotion } = useCelebration();

  const handleBegin = () => {
    ensureSound();
    audio.playChimeCascade();
    fx.firework(0.5, 0.35, 42);
    document.getElementById(SECTION_IDS.stars)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <section
      id={SECTION_IDS.hero}
      className="hero-dvh flex flex-col items-center justify-center space-y-6 py-4 text-center sm:space-y-8"
    >
      <div className="relative inline-flex max-w-full items-center justify-center">
        <div className="absolute -inset-2 animate-pulse rounded-full bg-gradient-to-tr from-liquidGold/30 via-roseChampagne/20 to-liquidGold/30 blur-xl" />
        <div className="couture-glass relative flex items-center gap-2 rounded-full border border-liquidGold/40 px-4 py-2 font-cinzel text-[10px] uppercase tracking-[0.2em] text-liquidGold sm:gap-3 sm:px-6 sm:text-sm sm:tracking-[0.28em]">
          <span aria-hidden="true">✦</span>
          <span>December 25 • A Rare Soul Was Born</span>
          <span aria-hidden="true">✦</span>
        </div>
      </div>

      <div className="max-w-3xl space-y-3 px-1 sm:space-y-4">
        <p className="font-serif text-lg italic tracking-wide text-roseChampagne sm:text-2xl">
          Across every constellation in the winter sky
        </p>
        <h1 className="hero-title-fluid break-words font-serif font-semibold tracking-tight">
          Happy Birthday,
          <br />
          <span className="text-liquid-gold font-bold italic">{state.recipient}</span>
        </h1>
        <p className="mx-auto max-w-2xl pt-1 text-sm font-light leading-relaxed text-pearl/75 sm:text-xl">
          While the world celebrates a winter holiday, the universe pauses to honor its rarest masterpiece—the exact day
          you were born.
        </p>
      </div>

      <div className="mx-auto w-full max-w-md sm:max-w-xl">
        <CountdownCrest />
      </div>

      <div className="w-full px-2 pt-1 sm:w-auto sm:px-0">
        <button
          type="button"
          onClick={handleBegin}
          className="btn-gold-luxury touch-target mx-auto flex w-full cursor-pointer items-center justify-center gap-3 rounded-full px-8 py-4 text-sm font-semibold tracking-wide sm:w-auto sm:text-base"
        >
          <span>Begin Your Celestial Journey</span>
          <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </button>
      </div>
    </section>
  );
}
