'use client';

import { useCelebration } from '@/components/celebration-provider';

export function ToastBanner() {
  const { toastMessage, toastVisible } = useCelebration();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed bottom-24 left-4 right-4 z-50 flex justify-center transition-all duration-500 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 ${
        toastVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      }`}
    >
      <div className="couture-glass flex items-center gap-2 rounded-full border border-liquidGold/50 px-5 py-3 text-center text-xs font-medium text-liquidGold shadow-2xl sm:text-sm">
        <span aria-hidden="true">✦</span>
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
