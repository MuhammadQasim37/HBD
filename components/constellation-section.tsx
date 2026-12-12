'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { useCelebration } from '@/components/celebration-provider';
import { MemoryPhoto } from '@/components/memory-photo';
import { Reveal } from '@/components/reveal';
import { SectionHeading } from '@/components/section-heading';
import { CROWN_HEART_STARS, DEFAULT_STATE, SECTION_IDS } from '@/lib/defaults';

const GUIDE_PATH = 'M110,155 L185,95 L255,145 L320,75 L385,145 L455,95 L530,155 L320,330 Z';

function starIndexAt(x: number, y: number): number | null {
  const el = document.elementFromPoint(x, y);
  const beacon = el?.closest('[data-star-idx]');
  if (!beacon) return null;
  const idx = Number(beacon.getAttribute('data-star-idx'));
  return Number.isInteger(idx) ? idx : null;
}

export function ConstellationSection() {
  const { state, audio, fx, toast } = useCelebration();
  const [lit, setLit] = useState<ReadonlySet<number>>(new Set());
  // Mirrors `lit` so timer-driven calls (Connect All) never see stale state.
  const litRef = useRef<Set<number>>(new Set());
  const [selected, setSelected] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const stop = () => setDragging(false);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, []);

  const illuminate = (idx: number) => {
    const wasNew = !litRef.current.has(idx);
    litRef.current.add(idx);
    setLit(new Set(litRef.current));
    setSelected(idx);
    audio.playStarHarp(idx);

    if (wasNew && litRef.current.size === CROWN_HEART_STARS.length) {
      fx.firework(0.5, 0.35, 58);
      fx.hearts(18);
      toast('All 7 Crown-Heart Stars Connected! ✦');
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    event.preventDefault();
    setDragging(true);
    const idx = starIndexAt(event.clientX, event.clientY);
    if (idx !== null) illuminate(idx);
  };

  const handlePointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    const idx = starIndexAt(event.clientX, event.clientY);
    if (idx !== null && idx !== selected) illuminate(idx);
  };

  const handleKey = (event: KeyboardEvent<SVGGElement>, idx: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      illuminate(idx);
    }
  };

  const weaveAll = () => {
    CROWN_HEART_STARS.forEach((_, idx) => window.setTimeout(() => illuminate(idx), idx * 180));
  };

  const complete = lit.size === CROWN_HEART_STARS.length;
  const litPoints = [...lit].sort((a, b) => a - b).flatMap((i) => {
    const point = CROWN_HEART_STARS[i];
    return point ? [point] : [];
  });
  const threadPath =
    litPoints.length > 1
      ? litPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + (complete ? ' L320,330 Z' : '')
      : '';

  const star = selected !== null ? (state.stars[selected] ?? DEFAULT_STATE.stars[selected]) : null;
  const roman = selected !== null ? CROWN_HEART_STARS[selected]?.roman : null;

  return (
    <Reveal id={SECTION_IDS.stars} className="space-y-6 sm:space-y-8">
      <SectionHeading eyebrow="Act II • The Celestial Map" title="Weave Your Crown Constellation">
        Tap or swipe across the 7 luminous stars below to connect them with threads of liquid gold and unveil each
        cherished memory.
      </SectionHeading>

      <div className="couture-glass relative overflow-hidden rounded-3xl p-4 sm:p-9">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="font-cinzel text-xs uppercase tracking-widest text-liquidGold/90">
            Stars Lit: <strong className="text-liquidGold">{lit.size} / 7</strong>
          </span>
          <button
            type="button"
            onClick={weaveAll}
            className="touch-target cursor-pointer rounded-full border border-liquidGold/30 bg-liquidGold/10 px-3 py-1.5 text-xs text-roseChampagne transition hover:text-liquidGold"
          >
            Connect All Stars ✦
          </button>
        </div>

        <div className="relative mx-auto aspect-[25/16] w-full max-w-2xl touch-none select-none">
          <svg
            viewBox="70 35 500 320"
            role="group"
            aria-label="Seven memory stars"
            className="h-full w-full touch-none overflow-visible"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
          >
            <defs>
              <radialGradient id="luminousStarHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF9D2" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#F5D076" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#E8A598" stopOpacity="0" />
              </radialGradient>
              <filter id="celestialBlurGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            <circle cx="320" cy="195" r="165" fill="none" stroke="rgba(245, 208, 118, 0.08)" strokeWidth="1" strokeDasharray="3 6" />
            <circle cx="320" cy="195" r="115" fill="none" stroke="rgba(232, 165, 152, 0.08)" strokeWidth="1" />
            <path d={GUIDE_PATH} fill="none" stroke="rgba(245, 208, 118, 0.16)" strokeWidth="1.5" strokeDasharray="5 6" />

            <g filter="url(#celestialBlurGlow)">
              {threadPath && (
                <path
                  d={threadPath}
                  fill={complete ? 'rgba(244, 194, 194, 0.16)' : 'none'}
                  stroke="#F5D061"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}
            </g>

            <g>
              {CROWN_HEART_STARS.map((pt, idx) => {
                const isLit = lit.has(idx);
                const isActive = selected === idx;
                return (
                  <g
                    key={pt.roman}
                    data-star-idx={idx}
                    className="cursor-pointer"
                    tabIndex={0}
                    role="button"
                    aria-label={`Star ${pt.roman}${isLit ? ', lit' : ''}`}
                    onKeyDown={(event) => handleKey(event, idx)}
                  >
                    <circle cx={pt.x} cy={pt.y} r="34" fill="transparent" />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 32 : isLit ? 25 : 18}
                      fill="url(#luminousStarHalo)"
                      opacity={isLit ? 1 : 0.5}
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 10 : isLit ? 8.5 : 7}
                      fill={isLit ? '#FFF6C3' : '#94A3B8'}
                      stroke={isLit ? '#F5D076' : 'rgba(245, 208, 118, 0.55)'}
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 24}
                      textAnchor="middle"
                      fontFamily="'Cinzel Variable', serif"
                      fontSize="17"
                      fill={isLit ? '#F5D076' : 'rgba(250, 248, 245, 0.65)'}
                    >
                      {pt.roman}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        <div
          aria-live="polite"
          className="mx-auto mt-4 flex max-w-2xl flex-col items-center gap-4 rounded-2xl border border-liquidGold/30 bg-obsidian/90 p-4 text-center transition-all duration-500 sm:flex-row sm:gap-5 sm:p-7 sm:text-left"
        >
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-liquidGold/45 bg-velvetCard shadow-lg sm:h-24 sm:w-24">
            <MemoryPhoto
              src={selected !== null ? state.photoUrl : ''}
              alt="A cherished memory"
              sizes="96px"
              fallback={
                <div className="flex flex-col items-center text-liquidGold">
                  <span className="text-xl sm:text-2xl" aria-hidden="true">
                    ✦
                  </span>
                  <span className="mt-0.5 font-cinzel text-[9px] tracking-widest sm:text-[10px]">
                    STAR {roman ?? 'I'}
                  </span>
                </div>
              }
            />
          </div>

          <div className="flex-1 space-y-1.5">
            <div className="font-cinzel text-xs uppercase tracking-[0.2em] text-liquidGold">
              {roman ? `Star ${roman}` : 'Star I'} • {star ? star.title : 'Touch any star to unveil'}
            </div>
            <p className="font-serif text-base italic leading-relaxed text-pearl/90 sm:text-xl">
              {star
                ? `"${star.prose}"`
                : '"Seven stars stand guard over December 25th, each holding a truth about why your presence in this world is an irreplaceable gift."'}
            </p>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
