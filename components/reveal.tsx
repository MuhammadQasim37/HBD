'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

interface RevealProps {
  id: string;
  className?: string;
  children: ReactNode;
}

/** A section that fades up the first time it scrolls into view. */
export function Reveal({ id, className = '', children }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id={id} ref={ref} className={`reveal scroll-mt-24 ${visible ? 'in-view' : ''} ${className}`}>
      {children}
    </section>
  );
}
