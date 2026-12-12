import type { Metadata } from 'next';
import Link from 'next/link';
import PublicPageShell from '@/components/PublicPageShell';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Find answers about Droplink accounts, email verification, link limits, custom themes, link scheduling, QR codes, and privacy-friendly analytics.',
  alternates: { canonical: '/faq' },
};

const FAQS = [
  {
    q: 'What is Droplink and how does it work?',
    a: 'Droplink is a link-in-bio platform that lets you combine your social profiles, websites, videos, and portfolios into one clean page. Share your unique Droplink URL in Instagram, TikTok, X, or YouTube bios.',
  },
  {
    q: 'How do I verify my email and publish my profile?',
    a: 'After signing up, enter the 6-digit verification code sent to your inbox on the Verify Email page. Once verified, your public profile becomes live immediately.',
  },
  {
    q: 'How many links can I add on the Free plan?',
    a: 'Free plan limits are shown live on the Pricing page and in your Dashboard Links meter. Upgrading to Pro or Business unlocks unlimited links.',
  },
  {
    q: 'Can I customize colors, gradients, and fonts?',
    a: 'Yes. In Dashboard → Theme you can switch between Light, Dark, and Gradient modes, pick free gradient presets, change button styles and fonts, and preview changes live before saving. Pro unlocks custom gradient color builders and premium presets.',
  },
  {
    q: 'Can I schedule links to go live automatically?',
    a: 'Yes. Pro and Business users can set optional start and end dates on any link so promotions, launches, or events appear and expire automatically.',
  },
  {
    q: 'How does analytics retention work?',
    a: 'Droplink tracks profile views, link clicks, click-through rate, referrers, and device types using daily-rotating salted hashes without storing raw visitor IP addresses. Free retains 7 days, Pro retains 90 days (plus CSV export), and Business retains 365 days.',
  },
];

export default function FaqPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <PublicPageShell
      title="Frequently Asked Questions"
      subtitle="Everything you need to know about setting up and growing your Droplink page."
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="divide-y divide-white/10">
        {FAQS.map((item) => (
          <div key={item.q} className="py-5 first:pt-0 last:pb-0">
            <h2 className="text-base sm:text-lg font-bold text-white mb-2">{item.q}</h2>
            <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/15">
        <p className="text-sm text-blue-200">
          Still have questions? Our team is happy to help.
        </p>
        <Link
          href="/contact"
          className="inline-flex items-center justify-center px-5 py-2.5 bg-white text-blue-900 font-semibold rounded-xl hover:bg-blue-50 transition text-sm whitespace-nowrap shrink-0"
        >
          Contact Support
        </Link>
      </div>
    </PublicPageShell>
  );
}
