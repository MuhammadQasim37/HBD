'use client';

import type { CSSProperties } from 'react';
import { useCelebration } from '@/components/celebration-provider';

export function HeartsLayer() {
  const { hearts, removeHeart } = useCelebration();

  return (
    <>
      {hearts.map((heart) => {
        const style = {
          left: `${heart.left}%`,
          fontSize: `${heart.size}px`,
          animationDuration: `${heart.duration}s`,
          animationDelay: `${heart.delay}s`,
          '--drift': `${heart.drift}px`,
          '--spin': `${heart.spin}deg`,
        } as CSSProperties;

        return (
          <span
            key={heart.id}
            aria-hidden="true"
            className="float-heart"
            style={style}
            onAnimationEnd={() => removeHeart(heart.id)}
          >
            {heart.icon}
          </span>
        );
      })}
    </>
  );
}
