import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import CreatorMarqueeSection from '@/components/CreatorMarqueeSection';
import StackingShowcaseSection from '@/components/StackingShowcaseSection';
import FeaturesSection from '@/components/FeaturesSection';
import ComparisonSection from '@/components/ComparisonSection';
import UseCasesSection from '@/components/UseCasesSection';
import TestimonialsSection from '@/components/TestimonialsSection';
import HowItWorksSection from '@/components/HowItWorksSection';
import PricingSection from '@/components/PricingSection';
import FinalCtaSection from '@/components/FinalCtaSection';
import Footer from '@/components/Footer';
import LandingMotion from '@/components/LandingMotion';

export default function LandingPage() {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://droplink-web.vercel.app').replace(/\/$/, '');

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Droplink',
      url: appUrl,
      logo: `${appUrl}/icons/icon-512x512.png`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Droplink',
      url: appUrl,
      description:
        'Create a fast, customizable link-in-bio page with custom image & gradient themes, link scheduling, QR codes, and privacy-first analytics.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Droplink',
      applicationCategory: 'SocialNetworkingApplication',
      operatingSystem: 'Web',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      description:
        'Create a fast, customizable link-in-bio profile with custom image & gradient themes, link scheduling, and analytics. Free forever or one-time Lifetime Pro with no monthly fees.',
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.8',
        ratingCount: '1000',
      },
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="relative min-h-screen bg-bg-primary text-text-primary overflow-x-clip selection:bg-brand/30 selection:text-text-on-brand">
        {/* Lightweight Radial Ambient Glow (zero GPU blur filter cost on scroll) */}
        <div
          className="pointer-events-none fixed inset-0 z-0"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 70% 45% at 50% 0%, rgba(20, 99, 255, 0.14), transparent 70%), radial-gradient(ellipse 50% 40% at 90% 95%, rgba(20, 99, 255, 0.08), transparent 70%)',
          }}
        />

        <div className="relative z-10">
          <Header />
          <LandingMotion>
            <HeroSection />
            <CreatorMarqueeSection />
            <StackingShowcaseSection />
            <FeaturesSection />
            <ComparisonSection />
            <UseCasesSection />
            <TestimonialsSection />
            <HowItWorksSection />
            <PricingSection />
            <FinalCtaSection />
          </LandingMotion>
          <Footer />
        </div>
      </div>
    </>
  );
}
