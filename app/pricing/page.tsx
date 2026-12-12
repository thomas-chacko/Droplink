import type { Metadata } from 'next';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import PricingSection from '@/components/PricingSection';

export const metadata: Metadata = {
  title: 'Pricing Plans',
  description: 'Simple, transparent pricing for creators and teams. Start free on Droplink and upgrade when you need unlimited links, pro themes, and extended analytics.',
  alternates: { canonical: '/pricing' },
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
