import { AppShell } from '@/components/app-shell';
import { CakeSection } from '@/components/cake-section';
import { ConstellationSection } from '@/components/constellation-section';
import { Footer } from '@/components/footer';
import { HeroSection } from '@/components/hero-section';
import { KeepsakeBoxSection } from '@/components/keepsake-box-section';
import { LanternSection } from '@/components/lantern-section';
import { ReasonsSection } from '@/components/reasons-section';

export default function HomePage() {
  return (
    <AppShell>
      <main className="relative z-10 mx-auto max-w-5xl space-y-20 px-4 pb-32 pt-24 sm:space-y-32 sm:px-6 sm:pt-28">
        <HeroSection />
        <ConstellationSection />
        <KeepsakeBoxSection />
        <ReasonsSection />
        <CakeSection />
        <LanternSection />
        <Footer />
      </main>
    </AppShell>
  );
}
