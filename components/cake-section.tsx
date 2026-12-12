'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useCelebration } from '@/components/celebration-provider';
import { Reveal } from '@/components/reveal';
import { SECTION_IDS } from '@/lib/defaults';

interface CandleSpec {
  cx: number;
  bodyY: number;
  flameBase: number;
  flameHeight: number;
  glowR: number;
  outer: string;
  inner: string;
  stripe: string;
  delay: '' | 'd1' | 'd2' | 'd3' | 'd4';
}

const CANDLES: readonly CandleSpec[] = [
  { cx: 130.5, bodyY: 84, flameBase: 74, flameHeight: 24, glowR: 17, outer: '#F5D076', inner: '#FFFFFF', stripe: '#E8A598', delay: '' },
  { cx: 160.5, bodyY: 79, flameBase: 69, flameHeight: 24, glowR: 18, outer: '#E8A598', inner: '#FFF9C4', stripe: '#F5D076', delay: 'd1' },
  { cx: 190, bodyY: 73, flameBase: 64, flameHeight: 26, glowR: 20, outer: '#F5D076', inner: '#FFFFFF', stripe: '#E8A598', delay: 'd2' },
  { cx: 219.5, bodyY: 79, flameBase: 69, flameHeight: 24, glowR: 18, outer: '#E8A598', inner: '#FFF9C4', stripe: '#F5D076', delay: 'd3' },
  { cx: 249.5, bodyY: 84, flameBase: 74, flameHeight: 24, glowR: 17, outer: '#F5D076', inner: '#FFFFFF', stripe: '#E8A598', delay: 'd4' },
];

const DEFAULT_SUBTITLE = 'Close your eyes, make your wish, and blow into your microphone—or tap any flame on the cake below.';

type AudioContextConstructor = typeof AudioContext;
interface WebkitAudioWindow extends Window {
  webkitAudioContext?: AudioContextConstructor;
}

interface CandleProps {
  spec: CandleSpec;
  index: number;
  lit: boolean;
  onBlow: (index: number) => void;
  flameRef: (el: SVGGElement | null) => void;
}

function Candle({ spec, index, lit, onBlow, flameRef }: CandleProps) {
  const { cx, bodyY, flameBase, flameHeight, glowR, outer, inner, stripe, delay } = spec;
  const tip = flameBase - flameHeight;
  const bodyHeight = 126 - bodyY;
  const hitY = bodyY - 50;

  return (
    <g
      className="cursor-pointer"
      role="button"
      tabIndex={0}
      aria-label={lit ? `Blow out candle ${index + 1}` : `Candle ${index + 1} is out`}
      onClick={() => onBlow(index)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onBlow(index);
        }
      }}
    >
      <rect x={cx - 15} y={hitY} width="30" height={128 - hitY} fill="transparent" />
      <rect x={cx - 4.5} y={bodyY} width="9" height={bodyHeight} rx="3" fill="#FAF8F5" stroke="#F5D076" strokeWidth="1" />
      <path
        d={`M${cx - 4.5},${bodyY + 10} L${cx + 4.5},${bodyY + 17} M${cx - 4.5},${bodyY + 23} L${cx + 4.5},${bodyY + 30}`}
        stroke={stripe}
        strokeWidth="2"
      />
      <line x1={cx} y1={bodyY - 6} x2={cx} y2={bodyY} stroke="#C89B3C" strokeWidth="2" />
      <circle className={`smoke-wisp ${lit ? '' : 'active'}`} cx={cx} cy={flameBase - 4} r="5" fill="#CBD5E1" />
      <g ref={flameRef} style={{ transformOrigin: `${cx}px ${flameBase}px` }}>
        <g className={`candle-flame ${delay} ${lit ? '' : 'extinguished'}`}>
          <circle cx={cx} cy={flameBase - 10} r={glowR} fill="url(#goldenCandleGlow)" />
          <path
            d={`M${cx},${tip} C${cx + 5.5},${tip + 9} ${cx + 6.5},${tip + 18} ${cx},${flameBase} C${cx - 6.5},${tip + 18} ${cx - 5.5},${tip + 9} ${cx},${tip} Z`}
            fill={outer}
          />
          <path
            d={`M${cx},${flameBase - 17} C${cx + 3},${flameBase - 12} ${cx + 3},${flameBase - 6} ${cx},${flameBase - 2} C${cx - 3},${flameBase - 6} ${cx - 3},${flameBase - 12} ${cx},${flameBase - 17} Z`}
            fill={inner}
          />
        </g>
      </g>
    </g>
  );
}

export function CakeSection() {
  const { audio, fx, toast, ensureSound } = useCelebration();
  const [lit, setLit] = useState<boolean[]>(() => CANDLES.map(() => true));
  const [listening, setListening] = useState(false);
  const [breath, setBreath] = useState(0);

  const litRef = useRef<boolean[]>(CANDLES.map(() => true));
  const flameRefs = useRef<(SVGGElement | null)[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef(0);
  const micActiveRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const allOut = lit.every((value) => !value);

  const stopMic = useCallback(() => {
    micActiveRef.current = false;
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    micCtxRef.current?.close().catch(() => undefined);
    micCtxRef.current = null;
    setListening(false);
    setBreath(0);
    flameRefs.current.forEach((el) => {
      if (el) el.style.transform = '';
    });
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      stopMic();
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [stopMic]);

  const later = useCallback((ms: number, action: () => void) => {
    timersRef.current.push(window.setTimeout(action, ms));
  }, []);

  const extinguish = useCallback(
    (index: number) => {
      if (!litRef.current[index]) return;
      litRef.current = litRef.current.map((value, i) => (i === index ? false : value));
      setLit([...litRef.current]);

      if (litRef.current.every((value) => !value)) {
        stopMic();
        fx.confetti();
        later(150, () => fx.firework(0.25, 0.3, 55));
        later(420, () => fx.firework(0.75, 0.28, 55));
        later(720, () => fx.firework(0.5, 0.22, 65));
        ensureSound();
        audio.playBirthdayMusicBox();
        fx.hearts(30);
        toast('May every wish in your heart come true! ✨');
      }
    },
    [audio, ensureSound, fx, later, stopMic, toast],
  );

  const blowAll = () => {
    CANDLES.forEach((_, index) => later(index * 130, () => extinguish(index)));
  };

  const relight = () => {
    litRef.current = CANDLES.map(() => true);
    setLit([...litRef.current]);
    audio.playChimeCascade();
  };

  const startMic = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      toast('Microphone sensor unavailable — tap the flames or "Make a Wish & Blow"!');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const Ctor: AudioContextConstructor | undefined =
        window.AudioContext || (window as WebkitAudioWindow).webkitAudioContext;
      if (!Ctor) {
        stream.getTracks().forEach((track) => track.stop());
        toast('Microphone sensor unavailable — tap the flames or "Make a Wish & Blow"!');
        return;
      }

      const micCtx = new Ctor();
      const analyser = micCtx.createAnalyser();
      analyser.fftSize = 256;
      micCtx.createMediaStreamSource(stream).connect(analyser);

      streamRef.current = stream;
      micCtxRef.current = micCtx;
      micActiveRef.current = true;
      setListening(true);
      toast('Blow gently toward your microphone to blow out the candles! 🌬️');

      const data = new Uint8Array(analyser.frequencyBinCount);
      let sustained = 0;
      let lastPct = -1;

      const monitor = () => {
        if (!micActiveRef.current) return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((sum, value) => sum + value, 0) / data.length;
        const pct = Math.min(100, Math.round((avg / 68) * 100));
        if (pct !== lastPct) {
          lastPct = pct;
          setBreath(pct);
        }

        const tilt = Math.min(28, (pct / 100) * 28);
        flameRefs.current.forEach((el, i) => {
          if (el) el.style.transform = `rotate(${tilt * (i % 2 === 0 ? 1 : 0.85)}deg) scaleY(${Math.max(0.65, 1 - pct / 260)})`;
        });

        if (pct >= 62) {
          sustained += 1;
          if (sustained >= 6) {
            const next = litRef.current.findIndex(Boolean);
            if (next !== -1) {
              extinguish(next);
              sustained = 2;
            }
          }
        } else {
          sustained = Math.max(0, sustained - 1);
        }
        rafRef.current = requestAnimationFrame(monitor);
      };
      monitor();
    } catch {
      toast('Mic access declined — tap the flames or "Make a Wish & Blow"!');
    }
  };

  return (
    <Reveal id={SECTION_IDS.cake} className="space-y-6 sm:space-y-8">
      <div className="couture-glass relative overflow-hidden rounded-3xl p-5 text-center sm:p-12">
        <div className="mx-auto mb-5 max-w-xl space-y-2.5">
          <span className="font-cinzel text-xs uppercase tracking-[0.28em] text-liquidGold">Act IV • The Midnight Wish</span>
          <h2 className="section-title-fluid font-serif font-semibold">Make a Wish &amp; Blow Out the Candles</h2>
          <p aria-live="polite" className="text-sm leading-relaxed text-pearl/80 sm:text-base">
            {allOut ? (
              <span className="font-semibold text-liquidGold">✦ Your midnight wish has ascended to the stars! Happy Birthday! ✦</span>
            ) : (
              DEFAULT_SUBTITLE
            )}
          </p>
        </div>

        <div className="levitate relative mx-auto my-3 w-full max-w-[340px] select-none">
          <svg viewBox="0 0 380 315" role="group" aria-label="Birthday cake with five candles" className="h-auto w-full drop-shadow-[0_24px_45px_rgba(245,208,118,0.22)]">
            <defs>
              <linearGradient id="obsidianCakeBody" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0D1224" />
                <stop offset="50%" stopColor="#1B2447" />
                <stop offset="100%" stopColor="#0A0E1C" />
              </linearGradient>
              <linearGradient id="liquidGoldTrim" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#A67C2E" />
                <stop offset="50%" stopColor="#FFF5C0" />
                <stop offset="100%" stopColor="#A67C2E" />
              </linearGradient>
              <linearGradient id="velvetFrosting" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FAF8F5" />
                <stop offset="100%" stopColor="#E6DCC8" />
              </linearGradient>
              <radialGradient id="goldenCandleGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF9C4" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#F5D076" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#E8A598" stopOpacity="0" />
              </radialGradient>
            </defs>

            <ellipse cx="190" cy="292" rx="125" ry="12" fill="url(#liquidGoldTrim)" opacity="0.9" />
            <path d="M172,265 L208,265 L220,292 L160,292 Z" fill="#C89B3C" />
            <ellipse cx="190" cy="265" rx="158" ry="15" fill="#FAF8F5" />
            <ellipse cx="190" cy="267" rx="158" ry="15" fill="none" stroke="url(#liquidGoldTrim)" strokeWidth="3" />

            <rect x="72" y="192" width="236" height="73" rx="14" fill="url(#obsidianCakeBody)" stroke="#F5D076" strokeWidth="1.5" />
            <rect x="72" y="247" width="236" height="8" fill="url(#liquidGoldTrim)" />
            <path d="M72,200 Q88,222 104,202 Q120,227 136,202 Q152,220 168,202 Q184,228 200,202 Q216,220 232,202 Q248,226 264,202 Q280,218 296,202 L308,200 L308,192 L72,192 Z" fill="url(#velvetFrosting)" />
            <circle cx="110" cy="233" r="3" fill="#E8A598" />
            <circle cx="150" cy="233" r="3.5" fill="#F5D076" />
            <circle cx="190" cy="233" r="4" fill="#E8A598" />
            <circle cx="230" cy="233" r="3.5" fill="#F5D076" />
            <circle cx="270" cy="233" r="3" fill="#E8A598" />

            <rect x="108" y="126" width="164" height="66" rx="12" fill="url(#obsidianCakeBody)" stroke="#F5D076" strokeWidth="1.5" />
            <rect x="108" y="177" width="164" height="7" fill="url(#liquidGoldTrim)" />
            <path d="M108,133 Q123,153 138,135 Q153,159 168,135 Q183,153 198,135 Q213,159 228,135 Q243,153 258,135 L272,133 L272,126 L108,126 Z" fill="url(#velvetFrosting)" />
            <circle cx="190" cy="160" r="15" fill="#070912" stroke="#F5D076" strokeWidth="1.5" />
            <text x="190" y="165" textAnchor="middle" fill="#F5D076" fontFamily="'Cinzel Variable', serif" fontWeight="bold" fontSize="13">
              25
            </text>

            {CANDLES.map((spec, index) => (
              <Candle
                key={spec.cx}
                spec={spec}
                index={index}
                lit={lit[index] ?? false}
                onBlow={extinguish}
                flameRef={(el) => {
                  flameRefs.current[index] = el;
                }}
              />
            ))}
          </svg>
        </div>

        {listening && (
          <div className="mx-auto mb-4 max-w-xs space-y-1.5">
            <div className="flex justify-between text-[11px] uppercase tracking-wider text-roseChampagne">
              <span>Microphone Breath Sensor</span>
              <span>{breath}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full border border-liquidGold/25 bg-obsidian">
              <div className="h-full bg-gradient-to-r from-liquidGold to-roseChampagne transition-all duration-75" style={{ width: `${breath}%` }} />
            </div>
          </div>
        )}

        <div className="mx-auto flex max-w-md flex-col items-stretch justify-center gap-3 pt-2 sm:max-w-none sm:flex-row sm:items-center sm:gap-4">
          {allOut ? (
            <button
              type="button"
              onClick={relight}
              className="couture-glass touch-target flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-liquidGold/45 px-6 py-3.5 text-sm font-medium text-liquidGold transition hover:bg-liquidGold/10 sm:w-auto"
            >
              <span aria-hidden="true">✨</span>
              <span>Relight Candles</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={blowAll}
                className="btn-gold-luxury touch-target flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold sm:w-auto sm:text-base"
              >
                <span aria-hidden="true">🌬️</span>
                <span>Make a Wish &amp; Blow</span>
              </button>
              <button
                type="button"
                onClick={listening ? stopMic : startMic}
                className="couture-glass touch-target flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-roseChampagne/40 px-5 py-3.5 text-sm font-medium text-pearl transition hover:border-liquidGold/60 hover:text-liquidGold sm:w-auto"
              >
                <span aria-hidden="true">🎙️</span>
                <span>{listening ? 'Listening... Blow Now!' : 'Blow Into Mic'}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </Reveal>
  );
}
