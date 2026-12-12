'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useCelebration } from '@/components/celebration-provider';
import { GiftIntro } from '@/components/gift-intro';
import { HeartsLayer } from '@/components/hearts-layer';
import { ObservatoryCanvas } from '@/components/observatory-canvas';
import { SectionDock } from '@/components/section-dock';
import { StudioDrawer } from '@/components/studio-drawer';
import { ToastBanner } from '@/components/toast-banner';
import { TopBar } from '@/components/top-bar';

const INTERACTIVE = 'button, input, textarea, label, a, svg, nav, header, [role="dialog"]';

/**
 * Client frame around the (server-rendered) page: canvas, intro, header, dock,
 * toast and the personalize studio. The page content arrives as `children`.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const { giftOpened, fx, audio } = useCelebration();
  const [studioOpen, setStudioOpen] = useState(false);
  const closeStudio = useCallback(() => setStudioOpen(false), []);

  // Keep the page still behind the gift screen.
  useEffect(() => {
    document.body.classList.toggle('overflow-hidden', !giftOpened);
    return () => document.body.classList.remove('overflow-hidden');
  }, [giftOpened]);

  // Tap the open sky anywhere for a firework.
  useEffect(() => {
    if (!giftOpened) return;
    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest(INTERACTIVE)) return;
      fx.fireworkAt(event.clientX, event.clientY, 26);
      audio.playChimeCascade();
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [giftOpened, fx, audio]);

  return (
    <>
      <ObservatoryCanvas />
      <div aria-hidden="true" className="pointer-events-none fixed left-[-10%] top-[-14%] z-0 h-[50vw] w-[50vw] rounded-full bg-roseChampagne/10 blur-[150px]" />
      <div aria-hidden="true" className="pointer-events-none fixed right-[-14%] top-[25%] z-0 h-[44vw] w-[44vw] rounded-full bg-emerald-400/[0.04] blur-[150px]" />
      <div aria-hidden="true" className="pointer-events-none fixed bottom-[-15%] left-[15%] z-0 h-[55vw] w-[55vw] rounded-full bg-liquidGold/[0.08] blur-[160px]" />

      <HeartsLayer />
      <GiftIntro />

      <div inert={!giftOpened}>
        <TopBar onOpenStudio={() => setStudioOpen(true)} />
        {children}
        <SectionDock />
      </div>

      <ToastBanner />
      {studioOpen && <StudioDrawer onClose={closeStudio} />}
    </>
  );
}
