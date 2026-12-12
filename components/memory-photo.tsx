'use client';

import Image from 'next/image';
import { useState, type ReactNode } from 'react';

interface MemoryPhotoProps {
  src: string;
  alt: string;
  sizes: string;
  fallback: ReactNode;
}

/**
 * Shows the person's photo with next/image. The URL is user supplied (any
 * https host or an uploaded data URL), so optimisation is switched off.
 * If the image fails to load, the fallback is shown instead.
 */
export function MemoryPhoto({ src, alt, sizes, fallback }: MemoryPhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) return <>{fallback}</>;

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized
      className="object-cover"
      onError={() => setFailedSrc(src)}
    />
  );
}
