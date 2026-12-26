import type { Metadata } from 'next';
import Link from 'next/link';
import PublicPageShell from '@/components/PublicPageShell';
import { FREE_MAX_LINKS } from '@/constants/enums';
import connectDB from '@/server/db/connection';
import PlanModel from '@/server/models/Plan';

export const revalidate = 300;

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://droplink-web.vercel.app').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'Frequently Asked Questions (FAQ) — Droplink Link in Bio',
  description:
    'Answers to common questions about Droplink: one-time Lifetime Pro pricing, free plan limits, custom background images, gradient themes, link scheduling, QR codes, and privacy-first analytics.',
  keywords: [
    'Droplink FAQ',
    'Link in bio FAQ',
    'Lifetime Pro link in bio',
    'Droplink pricing questions',
    'Custom background image link in bio',
    'Link scheduling bio page',
    'Privacy-first link analytics',
  ],
  alternates: { canonical: '/faq' },
  openGraph: {
    title: 'Frequently Asked Questions (FAQ) — Droplink',
    description:
      'Everything you need to know about Droplink’s Free plan, one-time Lifetime Pro upgrade, custom themes, link scheduling, and analytics.',
    url: `${APP_URL}/faq`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Droplink FAQ — Link in Bio Help & Answers',
    description:
      'Learn how Droplink works, how Lifetime Pro pricing works with no monthly fees, and how to customize your bio page.',
  },
};

function buildFaqs(freeMaxLinks: number) {
  const freeLinksText =
    freeMaxLinks === -1 ? 'unlimited active links' : `up to ${freeMaxLinks} active links`;

  return [
    {
      q: 'What is Droplink and how does it work?',
      a: 'Droplink is a fast, customizable link-in-bio platform that lets you combine your social profiles, portfolios, stores, WhatsApp links, and videos into one clean page. Share your unique Droplink URL across Instagram, YouTube, X, LinkedIn, and TikTok.',
    },
    {
      q: 'How does Lifetime Pro work? Are there any monthly fees?',
      a: 'Droplink uses a simple one-time payment model for Pro Lifetime instead of recurring monthly or yearly subscriptions. Once you unlock Pro Lifetime, you keep unlimited links, custom background images, link scheduling, SEO metadata, and branding removal forever.',
    },
    {
      q: 'What is included in the Free plan and is there a Free Trial?',
      a: `The Free plan is free forever and includes your custom username URL, ${freeLinksText}, Light/Dark/free Gradient themes, built-in QR code sharing, and 7-day analytics retention. New users can also activate a one-time free Pro trial directly inside the Dashboard to test all Pro features before upgrading.`,
    },
  {
    q: 'Can I upload custom background images and adjust blur or shadow overlay?',
    a: 'Yes. Pro users can upload a custom background image in Dashboard → Theme and fine-tune both the dark shadow overlay opacity and background blur slider so links and profile text always stay readable.',
  },
  {
    q: 'Can I customize colors, gradients, button styles, and fonts?',
    a: 'Yes. In Dashboard → Theme you can switch between Light, Dark, Gradient, and Image modes, choose button styles (rounded, square, or outline), pick custom fonts, and preview every change on a live mobile mockup before saving.',
  },
  {
    q: 'Can I schedule links to go live and expire automatically?',
    a: 'Yes. Pro users can set optional Schedule Start and Schedule End dates on any link so time-sensitive launches, webinars, or promotional offers appear and hide automatically.',
  },
  {
    q: 'What analytics does Droplink track and is it privacy-friendly?',
    a: 'Droplink tracks profile views, unique visitors, link clicks, click-through rate (CTR), top referrers, countries, devices, browsers, operating systems, and recent activity logs with timestamps. All tracking is cookieless and uses daily-rotating salted hashes without storing raw visitor IP addresses. Pro also includes CSV export and extended retention.',
  },
  {
    q: 'Does Droplink include a QR code and installable mobile app?',
    a: 'Yes. Every public profile has a one-tap QR Code modal and native Share button. Droplink is also an installable Progressive Web App (PWA) that you can add to your phone home screen or desktop from Settings.',
  },
  {
    q: 'How do I verify my email and publish my public profile?',
    a: 'After signing up, enter the 6-digit verification code sent to your email on the Verify Email page. Once verified, your public Droplink page becomes live immediately.',
  },
  ];
}

export default async function FaqPage() {
  let freeMaxLinks = FREE_MAX_LINKS;
  try {
    await connectDB();
    const freePlan = await PlanModel.findOne({ key: 'free' })
      .select('limits.maxLinks')
      .lean<{ limits?: { maxLinks?: number } } | null>();
    if (typeof freePlan?.limits?.maxLinks === 'number') {
      freeMaxLinks = freePlan.limits.maxLinks;
    }
  } catch {
    // Fall back to FREE_MAX_LINKS when DB is unreachable during static build.
  }

  const faqs = buildFaqs(freeMaxLinks);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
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
      subtitle="Everything you need to know about Droplink’s Free plan, one-time Lifetime Pro, customization, and privacy-first analytics."
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="divide-y divide-white/10">
        {faqs.map((item) => (
          <article key={item.q} className="py-5 first:pt-0 last:pb-0">
            <h2 className="text-base sm:text-lg font-bold text-white mb-2">{item.q}</h2>
            <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed">{item.a}</p>
          </article>
        ))}
      </div>

      <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/15">
        <div className="space-y-1">
          <p className="text-sm text-blue-200">
            Still have questions? Check our{' '}
            <Link href="/pricing" className="text-yellow-300 underline hover:text-yellow-200">
              Pricing page
            </Link>{' '}
            or reach out to our team.
          </p>
        </div>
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
