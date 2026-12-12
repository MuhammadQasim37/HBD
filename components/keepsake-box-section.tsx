'use client';

import { useEffect, useState } from 'react';
import { useCelebration } from '@/components/celebration-provider';
import { MemoryPhoto } from '@/components/memory-photo';
import { Reveal } from '@/components/reveal';
import { SectionHeading } from '@/components/section-heading';
import { SECTION_IDS } from '@/lib/defaults';

export function KeepsakeBoxSection() {
  const { state, audio, fx, toast } = useCelebration();
  const [isOpen, setIsOpen] = useState(false);
  const [sealBroken, setSealBroken] = useState(false);
  const [typed, setTyped] = useState(0);

  const letter = state.letter;
  const isTyping = sealBroken && typed < letter.length;

  useEffect(() => {
    if (!isTyping) return;
    const id = window.setInterval(() => {
      setTyped((count) => Math.min(count + 1, letter.length));
    }, 22);
    return () => window.clearInterval(id);
  }, [isTyping, letter.length]);

  const openBox = () => {
    setIsOpen(true);
    audio.playChimeCascade();
    fx.firework(0.5, 0.4, 38);
    fx.hearts(16);
    toast('Velvet Keepsake Box Unlocked ✦');
  };

  const breakSeal = () => {
    setSealBroken(true);
    setTyped(0);
    audio.playChimeCascade();
  };

  return (
    <Reveal id={SECTION_IDS.box} className="space-y-6 sm:space-y-10">
      <SectionHeading eyebrow="Act III • Maison Décembre" title="The Velvet Keepsake Box">
        Tap the golden silk ribbon clasp to unbox your portrait locket and break the crimson wax seal on your birthday
        letter.
      </SectionHeading>

      <div className={`jewelry-stage ${isOpen ? 'jewelry-box-open' : ''}`}>
        <div className="velvet-suede relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-liquidGold/40 p-5 sm:min-h-[380px] sm:p-12">
          <div
            className="jewelry-box-lid velvet-suede absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center"
            aria-hidden={isOpen}
          >
            <div className="gold-ribbon-v pointer-events-none absolute bottom-0 left-1/2 top-0 w-8 -translate-x-1/2 opacity-90 sm:w-10" />
            <div className="gold-ribbon-h pointer-events-none absolute left-0 right-0 top-1/2 h-8 -translate-y-1/2 opacity-90 sm:h-10" />

            <button
              type="button"
              onClick={openBox}
              disabled={isOpen}
              aria-label="Untie ribbon and open velvet jewelry box"
              className="relative z-30 flex h-28 w-28 cursor-pointer flex-col items-center justify-center rounded-full border-4 border-obsidian/80 bg-gradient-to-br from-[#FFF3B0] via-liquidGold to-goldDeep text-obsidian shadow-[0_0_45px_rgba(245,208,118,0.65)] transition-transform duration-300 hover:scale-105 active:scale-95 sm:h-32 sm:w-32"
            >
              <span className="font-cinzel text-xs font-bold uppercase tracking-[0.2em]">Untie</span>
              <span className="font-serif text-xl font-bold italic leading-tight sm:text-2xl">25 • XII</span>
              <span className="mt-0.5 text-[10px] uppercase tracking-widest opacity-85">Tap to Open</span>
            </button>
          </div>

          <div
            inert={!isOpen}
            className={`relative z-10 w-full space-y-6 transition-opacity duration-1000 sm:space-y-8 ${
              isOpen ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="flex flex-col items-center space-y-3 text-center sm:space-y-4">
              <p className="font-cinzel text-[11px] uppercase tracking-[0.22em] text-roseChampagne/95">
                Golden Keepsake Locket • <span className="text-liquidGold">{state.recipient}</span>
              </p>
              <div className="relative h-28 w-28 rounded-full bg-gradient-to-tr from-goldDeep via-[#FFF4B8] to-liquidGold p-2 shadow-[0_0_40px_rgba(245,208,118,0.4)] sm:h-36 sm:w-36">
                <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-obsidian bg-obsidian">
                  <MemoryPhoto
                    src={state.photoUrl}
                    alt={`${state.recipient}, keepsake locket portrait`}
                    sizes="144px"
                    fallback={
                      <div className="flex flex-col items-center justify-center text-liquidGold">
                        <span className="font-cinzel text-2xl font-bold sm:text-3xl">25</span>
                        <span className="font-serif text-xs italic text-roseChampagne">December</span>
                      </div>
                    }
                  />
                </div>
              </div>
            </div>

            {!sealBroken ? (
              <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-liquidGold/30 bg-obsidian/80 p-5 text-center sm:p-8">
                <p className="font-serif text-base italic text-pearl/90 sm:text-xl">
                  Beneath the locket rests a folded parchment letter sealed in crimson wax.
                </p>
                <div className="flex flex-col items-center pt-1">
                  <button
                    type="button"
                    onClick={breakSeal}
                    aria-label="Break the wax seal"
                    className="wax-stamp flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-liquidGold/45 text-liquidGold active:scale-95"
                  >
                    <span className="font-cinzel text-2xl font-bold tracking-wider">25</span>
                    <span className="text-[9px] uppercase tracking-[0.2em] text-pearl/95">Break Seal</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-2xl">
                <article className="parchment-sheet space-y-5 rounded-2xl border-2 border-liquidGold/70 p-5 sm:p-10">
                  <div className="flex items-center justify-between gap-3 border-b border-amber-900/15 pb-4">
                    <div>
                      <p className="font-cinzel text-[10px] uppercase tracking-[0.22em] text-amber-900/75">
                        December 25th • Midnight Archive
                      </p>
                      <h3 className="mt-0.5 font-serif text-xl font-bold text-stone-900 sm:text-3xl">
                        Dearest <span className="italic text-rose-900">{state.recipient}</span>,
                      </h3>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-rose-900/25 bg-rose-950/10 font-cinzel text-xs font-bold text-rose-900">
                      25
                    </span>
                  </div>

                  <div
                    aria-label="Birthday letter"
                    className="min-h-[140px] whitespace-pre-line font-serif text-base leading-relaxed text-stone-800 sm:text-xl"
                  >
                    {letter.slice(0, typed)}
                  </div>

                  <div className="flex flex-col justify-between gap-3 border-t border-amber-900/15 pt-4 sm:flex-row sm:items-end">
                    <div>
                      <p className="text-[11px] uppercase tracking-widest text-stone-500">With endless devotion,</p>
                      <p className="mt-0.5 font-serif text-xl font-semibold italic text-rose-950 sm:text-3xl">
                        {state.sender}
                      </p>
                    </div>
                    {isTyping && (
                      <button
                        type="button"
                        onClick={() => setTyped(letter.length)}
                        className="touch-target cursor-pointer self-start text-xs text-stone-600 underline underline-offset-4 hover:text-rose-900 sm:self-auto"
                      >
                        Show Full Letter Instantly
                      </button>
                    )}
                  </div>
                </article>
              </div>
            )}

            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="touch-target cursor-pointer px-4 text-xs text-pearl/55 underline underline-offset-4 transition hover:text-liquidGold"
              >
                Close &amp; Re-tie Velvet Box
              </button>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
