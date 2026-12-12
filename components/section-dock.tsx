'use client';

import { useEffect, useState } from 'react';
import { useCelebration } from '@/components/celebration-provider';
import { SECTION_IDS } from '@/lib/defaults';

const ITEMS = [
  { id: SECTION_IDS.hero, label: 'Home', icon: '🌙' },
  { id: SECTION_IDS.stars, label: 'Stars', icon: '⭐' },
  { id: SECTION_IDS.box, label: 'Gift', icon: '🎁' },
  { id: SECTION_IDS.cake, label: 'Cake', icon: '🎂' },
  { id: SECTION_IDS.lanterns, label: 'Wish', icon: '🏮' },
] as const;

const OBSERVED_IDS = [SECTION_IDS.hero, SECTION_IDS.stars, SECTION_IDS.box, SECTION_IDS.reasons, SECTION_IDS.cake, SECTION_IDS.lanterns];

export function SectionDock() {
  const { reducedMotion } = useCelebration();
  const [activeId, setActiveId] = useState<string>(SECTION_IDS.hero);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    OBSERVED_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // The reasons section has no dock button, so it keeps the Gift button lit.
  const highlighted = activeId === SECTION_IDS.reasons ? SECTION_IDS.box : activeId;

  return (
    <nav aria-label="Sections" className="dock couture-glass fixed left-1/2 z-40 flex -translate-x-1/2 gap-1 rounded-full p-1.5">
      {ITEMS.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-current={highlighted === item.id}
          onClick={() =>
            document.getElementById(item.id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
          }
          className="flex cursor-pointer flex-col items-center justify-center rounded-full text-[10px] text-pearl/75"
        >
          <span className="text-base" aria-hidden="true">
            {item.icon}
          </span>
          {item.label}
        </button>
      ))}
    </nav>
  );
}
