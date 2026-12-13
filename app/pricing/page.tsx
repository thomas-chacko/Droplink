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
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex flex-col overflow-x-hidden">
      <Header />
      <main className="flex-1 pt-6 sm:pt-10 pb-12">
        <PricingSection />
      </main>
      <Footer />
    </div>
  );
}
