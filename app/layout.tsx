import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/cinzel';
import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import { CelebrationProvider } from '@/components/celebration-provider';

export const metadata: Metadata = {
  title: 'December 25 • A Rare Soul Was Born',
  description: 'A little universe of stars, letters, candles and lanterns, made just for you.',
  openGraph: {
    title: 'A birthday gift is waiting for you ✨',
    description: 'Open it to find stars, a letter, a cake and a lantern.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#070912',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="font-sans antialiased selection:bg-liquidGold selection:text-obsidian">
        <CelebrationProvider>{children}</CelebrationProvider>
      </body>
    </html>
  );
}
