'use client';

import { useCelebration } from '@/components/celebration-provider';

export function TopBar({ onOpenStudio }: { onOpenStudio: () => void }) {
  const { isGiftMode, soundOn, toggleSound, previewDec25, togglePreviewDec25, fx, audio, toast } = useCelebration();

  const handlePreview = () => {
    const entering = !previewDec25;
    togglePreviewDec25();
    if (entering) {
      fx.firework(0.5, 0.3, 50);
      audio.playChimeCascade();
      toast('Previewing December 25th Live Celebration Mode ✦');
    }
  };

  return (
    <header
      className="pointer-events-none fixed left-0 right-0 top-0 z-40 flex items-center justify-between gap-2 sm:px-8"
      style={{
        paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
        paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
      }}
    >
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
        <div className="couture-glass hidden min-h-[42px] items-center gap-1.5 rounded-full px-3 py-2 font-cinzel text-xs tracking-[0.2em] text-liquidGold sm:flex">
          <span className="h-2 w-2 animate-ping rounded-full bg-roseChampagne" />
          <span>DEC 25</span>
        </div>
        {!isGiftMode && (
          <button
            type="button"
            onClick={handlePreview}
            className="couture-glass flex min-h-[42px] cursor-pointer items-center rounded-full px-3 py-2 text-[11px] font-medium text-pearl/90 transition hover:border-liquidGold/50 hover:text-liquidGold sm:px-3.5 sm:text-xs"
          >
            {previewDec25 ? '✦ Countdown Mode' : '✦ Dec 25 Mode'}
          </button>
        )}
      </div>

      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-3">
        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundOn ? 'Turn music off' : 'Turn music on'}
          aria-pressed={soundOn}
          className="couture-glass flex min-h-[42px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-liquidGold transition hover:bg-liquidGold/15 sm:px-3.5 sm:text-sm"
        >
          <svg
            className={`h-4 w-4 shrink-0 ${soundOn ? 'animate-pulse text-liquidGold' : 'text-roseChampagne'}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            {soundOn ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
              />
            ) : (
              <>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                />
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
              </>
            )}
          </svg>
          <span className="hidden sm:inline">{soundOn ? 'Harp On' : 'Harp Off'}</span>
        </button>

        {!isGiftMode && (
          <button
            type="button"
            onClick={onOpenStudio}
            className="couture-glass flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-pearl transition hover:border-liquidGold/60 hover:text-liquidGold sm:px-4 sm:text-sm"
          >
            <svg
              className="h-4 w-4 shrink-0 text-liquidGold"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
              />
            </svg>
            <span className="hidden sm:inline">Personalize &amp; Share</span>
            <span className="sm:hidden">Personalize</span>
          </button>
        )}
      </div>
    </header>
  );
}
