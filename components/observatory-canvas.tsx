'use client';

import { useEffect, useRef } from 'react';
import { useCelebration } from '@/components/celebration-provider';
import { ObservatoryEngine } from '@/lib/observatory';

export function ObservatoryCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { registerEngine, reducedMotion } = useCelebration();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new ObservatoryEngine(canvas, reducedMotion);
    engine.start();
    registerEngine(engine);

    const handleResize = () => engine.resize();
    const handlePointer = (event: PointerEvent) => engine.setPointer(event.clientX, event.clientY);
    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointer, { passive: true });

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointer);
      registerEngine(null);
      engine.destroy();
    };
  }, [registerEngine, reducedMotion]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}
