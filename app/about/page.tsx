import type { Metadata } from 'next';
import Link from 'next/link';
import {
  BarChart3,
  Calendar,
  Image as ImageIcon,
  Palette,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import PublicPageShell from '@/components/PublicPageShell';

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://droplink-web.vercel.app').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'About Droplink — Lifetime Link in Bio Platform for Creators',
  description:
    'Discover how Droplink helps creators, developers, and small businesses build a fast, SEO-friendly link-in-bio page with custom background images, gradients, link scheduling, QR codes, and privacy-first analytics — free forever or one-time Lifetime Pro.',
  keywords: [
    'About Droplink',
    'Link in bio platform',
    'Lifetime link in bio',
    'Linktree alternative without monthly fees',
    'Custom background image bio link',
    'Privacy-first link analytics',
    'Creator profile builder',
  ],
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'About Droplink — Lifetime Link in Bio Platform for Creators',
    description:
      'One fast, customizable link-in-bio hub with custom image backgrounds, gradient themes, link scheduling, and privacy-first analytics. Pay once for Lifetime Pro.',
    url: `${APP_URL}/about`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Droplink — Lifetime Link in Bio Platform',
    description:
      'Build your customizable link-in-bio page with custom images, gradients, scheduling, and analytics — no monthly fees.',
  },
};

const CORE_FEATURES = [
  {
    icon: ImageIcon,
    title: 'Custom Background Images & Overlay Controls',
    description:
      'Upload your own background photo and fine-tune dark shadow overlay opacity and blur so your profile text and links stay crisp and readable on every screen.',
  },
  {
    icon: Palette,
    title: 'Curated Gradients, Fonts & Button Styles',
    description:
      'Choose from Light, Dark, Gradient, or Image themes, customize typography and button shapes, and preview every change live before publishing.',
  },
  {
    icon: Calendar,
    title: 'Link Scheduling & Section Headers',
    description:
      'Organize links under clean section headers and schedule start or end dates so product launches, events, and promos appear automatically.',
  },
  {
    icon: BarChart3,
    title: 'Privacy-First Country, Browser & OS Analytics',
    description:
      'Track profile views, link clicks, CTR, top referrers, countries, devices, browsers, and operating systems without cookies or storing raw IP addresses.',
  },
  {
    icon: QrCode,
    title: 'Built-In QR Code & Instant Mobile Sharing',
    description:
      'Every Droplink profile includes a downloadable high-contrast QR code and native mobile share button — ideal for business cards, events, and posters.',
  },
  {
    icon: Sparkles,
    title: 'One-Time Lifetime Pro (No Monthly Bills)',
    description:
      'Start on our generous Free plan or try Pro free in your dashboard. When you upgrade to Pro Lifetime, you pay once and keep every Pro feature forever.',
  },
];

const AUDIENCES = [
  {
    role: 'Content Creators & Influencers',
    detail: 'Route Instagram, YouTube, X, and TikTok followers to your latest videos, merch, and sponsorships from one memorable link.',
  },
  {
    role: 'Developers & Designers',
    detail: 'Showcase GitHub repositories, live portfolios, case studies, and contact links with custom SEO titles and clean typography.',
  },
  {
    role: 'Small Businesses & Freelancers',
    detail: 'Combine WhatsApp booking links, menus, catalogs, and location details with a built-in QR code for offline-to-online traffic.',
  },
  {
    role: 'Podcasters & Educators',
    detail: 'Schedule episode drops, course signups, and newsletter links without paying recurring monthly SaaS fees.',
  },
];

export default function AboutPage() {
  const aboutJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About Droplink',
    url: `${APP_URL}/about`,
    description:
      'Droplink is a fast, customizable link-in-bio platform offering free profiles and one-time Lifetime Pro access with custom background images, gradients, link scheduling, and privacy-first analytics.',
    mainEntity: {
      '@type': 'Organization',
      name: 'Droplink',
      url: APP_URL,
      logo: `${APP_URL}/icons/icon-512x512.png`,
    },
  };

  return (
    <PublicPageShell
      title="About Droplink"
      subtitle="The fast, customizable link-in-bio platform built for creators, developers, and businesses — without recurring monthly fees."
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />

      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white">Why We Built Droplink</h2>
        <p className="leading-relaxed">
          Creators, indie developers, and small businesses share multiple destinations across social
          bios — portfolios, YouTube channels, online stores, WhatsApp booking links, and
          newsletters. Most link-in-bio tools lock basic customization behind expensive monthly
          subscriptions.
        </p>
        <p className="leading-relaxed">
          Droplink solves this with a fast, server-rendered profile at{' '}
          <span className="font-mono text-yellow-300">droplink-web.vercel.app/username</span>,
          complete visual control, and a transparent <strong>Free Forever</strong> or{' '}
          <strong>One-Time Lifetime Pro</strong> model. Pay once, own your Pro tools forever.
        </p>
      </section>

      <section className="space-y-4 pt-2">
        <h2 className="text-xl sm:text-2xl font-bold text-white">
          Core Features Built for Growth &amp; Speed
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {CORE_FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-2"
              >
                <div className="w-10 h-10 rounded-xl bg-yellow-400/15 border border-yellow-400/30 flex items-center justify-center text-yellow-300">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white">{item.title}</h3>
                <p className="text-sm text-blue-100/90 leading-relaxed">{item.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="space-y-4 pt-2">
        <h2 className="text-xl sm:text-2xl font-bold text-white inline-flex items-center gap-2">
          <Users className="w-5 h-5 text-yellow-400 shrink-0" />
          <span>Who Uses Droplink?</span>
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {AUDIENCES.map((aud) => (
            <div
              key={aud.role}
              className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-1.5"
            >
              <h3 className="text-sm sm:text-base font-bold text-white">{aud.role}</h3>
              <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">{aud.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 pt-2">
        <h2 className="text-xl sm:text-2xl font-bold text-white inline-flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>Security, Privacy &amp; SEO Ready</span>
        </h2>
        <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed">
          Every public Droplink profile is server-rendered for fast loading and search engine
          indexing, supports custom SEO titles and meta descriptions on Pro, and protects visitor
          privacy using cookieless, salted daily-rotating analytics. You can also explore our{' '}
          <Link href="/pricing" className="text-yellow-300 underline hover:text-yellow-200">
            Pricing plans
          </Link>
          , read our{' '}
          <Link href="/faq" className="text-yellow-300 underline hover:text-yellow-200">
            FAQs
          </Link>
          , or visit the{' '}
          <Link href="/help" className="text-yellow-300 underline hover:text-yellow-200">
            Help Center
          </Link>
          .
        </p>
      </section>

      <section className="rounded-2xl bg-white/5 border border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-white font-bold text-base sm:text-lg inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-yellow-400 shrink-0" />
            Ready to launch your Droplink page?
          </p>
          <p className="text-sm text-blue-200">
            Claim your custom URL in seconds and start sharing for free.
          </p>
        </div>
        <Link
          href="/signup"
          className="inline-flex items-center justify-center px-6 py-3 bg-yellow-400 text-gray-900 font-bold rounded-full hover:bg-yellow-300 transition text-sm whitespace-nowrap shrink-0"
        >
          Create Your Free Page
        </Link>
      </section>
    </PublicPageShell>
  );
}
