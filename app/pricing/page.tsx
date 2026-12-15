import type { Metadata } from 'next';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import PricingSection from '@/components/PricingSection';

export const metadata: Metadata = {
  title: 'Pricing Plans — Free Forever & One-Time Lifetime Pro',
  description:
    'Simple, transparent link-in-bio pricing with no monthly subscriptions. Start free on Droplink or unlock Lifetime Pro with a single one-time payment for unlimited links, custom background images, link scheduling, and full analytics.',
  keywords: [
    'Droplink pricing',
    'Lifetime Pro link in bio',
    'One-time payment link in bio',
    'Free link in bio',
    'Linktree alternative pricing',
  ],
  alternates: { canonical: '/pricing' },
  openGraph: {
    title: 'Droplink Pricing — Free Forever & One-Time Lifetime Pro',
    description:
      'Pay once, keep Pro forever. Unlimited links, custom background images, link scheduling, and privacy-first analytics.',
    url: '/pricing',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Droplink Pricing — One-Time Lifetime Pro',
    description: 'Start free forever or pay once for Lifetime Pro access with no monthly bills.',
  },
};

export default function PricingPage() {
  return (
    <div className="relative min-h-screen bg-bg-primary text-text-primary flex flex-col overflow-x-clip">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full bg-brand/10 blur-[140px]" />
      </div>
      <div className="relative z-10 flex flex-col flex-1">
        <Header />
        <main className="flex-1 pt-4 sm:pt-8 pb-12">
          <PricingSection />
        </main>
        <Footer />
      </div>
    </div>
  );
}
