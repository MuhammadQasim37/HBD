import type { ReactNode } from 'react';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  children?: ReactNode;
  className?: string;
}

/** Server component: static heading block shared by every act. */
export function SectionHeading({ eyebrow, title, children, className = '' }: SectionHeadingProps) {
  return (
    <div className={`mx-auto max-w-2xl space-y-2.5 px-1 text-center ${className}`}>
      <span className="font-cinzel text-xs uppercase tracking-[0.28em] text-liquidGold">{eyebrow}</span>
      <h2 className="section-title-fluid font-serif font-semibold">{title}</h2>
      {children ? <p className="text-sm leading-relaxed text-pearl/75 sm:text-base">{children}</p> : null}
    </div>
  );
}
