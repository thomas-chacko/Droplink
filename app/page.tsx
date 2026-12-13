import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import FeaturesSection from '@/components/FeaturesSection';
import TestimonialsSection from '@/components/TestimonialsSection';
import HowItWorksSection from '@/components/HowItWorksSection';
import PricingSection from '@/components/PricingSection';
import Footer from '@/components/Footer';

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
      <div className="min-h-screen bg-linear-to-br from-purple-900 via-blue-900 to-indigo-900 overflow-hidden">
        <Header />
        <HeroSection />
        <FeaturesSection />
        <TestimonialsSection />
        <HowItWorksSection />
        <PricingSection />
        <Footer />
      </div>
    </>
  );
}
