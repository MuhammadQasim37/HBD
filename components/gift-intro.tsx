'use client';

import { useEffect, useRef } from 'react';
import { useCelebration } from '@/components/celebration-provider';

export function GiftIntro() {
  const { state, hydrated, giftOpened, openGift, ensureSound, audio, fx } = useCelebration();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (hydrated) buttonRef.current?.focus({ preventScroll: true });
  }, [hydrated]);

  const handleOpen = () => {
    ensureSound();
    audio.playBirthdayMusicBox();
    openGift();
    window.scrollTo(0, 0);
    fx.hearts(32);
    fx.firework(0.5, 0.35, 54);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="giftIntroTitle"
      aria-hidden={giftOpened}
      inert={giftOpened}
      className={`gift-intro fixed inset-0 z-[60] flex flex-col items-center justify-center gap-6 px-6 text-center ${
        giftOpened ? 'is-open' : ''
      }`}
    >
      <p className="font-cinzel text-xs uppercase tracking-[0.3em] text-liquidGold">A gift for you</p>
      <div className="gift-heart text-8xl" aria-hidden="true">
        💝
      </div>
      <h2
        id="giftIntroTitle"
        className={`font-serif text-4xl font-semibold leading-tight transition-opacity duration-500 sm:text-6xl ${
          hydrated ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span className="text-liquid-gold break-words italic">{state.recipient}</span>
      </h2>
      <p className="max-w-sm font-serif text-lg italic text-pearl/80">
        Someone made a little universe just for you. Turn your sound on.
      </p>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleOpen}
        className="btn-gold-luxury touch-target cursor-pointer rounded-full px-10 py-4 text-base font-semibold"
      >
        Open Your Gift ✨
      </button>
    </div>
  );
}
