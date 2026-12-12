import type { Metadata } from 'next';
import Link from 'next/link';
import { BarChart3, Palette, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import PublicPageShell from '@/components/PublicPageShell';

export const metadata: Metadata = {
  title: 'About Droplink',
  description:
    'Learn how Droplink helps creators, developers, and teams organize all their social links, track privacy-friendly analytics, and customize a high-converting link-in-bio page.',
  alternates: { canonical: '/about' },
};

const HIGHLIGHTS = [
  {
    icon: Zap,
    title: 'Fast & Mobile-First',
    description:
      'Every Droplink profile is server-rendered and optimized so visitors open your links instantly on any device.',
  },
  {
    icon: Palette,
    title: 'Custom Themes & Gradients',
    description:
      'Match your brand with Light, Dark, and Gradient backgrounds, custom fonts, and flexible button styles.',
  },
  {
    icon: BarChart3,
    title: 'Privacy-First Analytics',
    description:
      'Understand profile views, link clicks, top referrers, and device breakdowns without intrusive visitor tracking.',
  },
  {
    icon: ShieldCheck,
    title: 'Built-In Link Safety',
    description:
      'Email verification, link scheduling, and active moderation keep creator profiles trustworthy for every visitor.',
  },
];

export default function AboutPage() {
  return (
    <PublicPageShell
      title="About Droplink"
      subtitle="One fast, customizable link-in-bio hub built for creators, developers, and modern brands."
    >
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white">Why We Built Droplink</h2>
        <p>
          Creators, freelancers, and growing teams share dozens of destinations across social bios —
          portfolios, YouTube channels, stores, newsletters, and booking links. Updating every
          platform one by one wastes time and loses traffic.
        </p>
        <p>
          Droplink brings everything together under a single memorable URL (
          <span className="font-mono text-yellow-300">droplink-web.vercel.app/username</span>) with
          clean visual customization, scheduled links, QR code sharing, and clear performance
          analytics.
        </p>
      </section>

      <section className="grid sm:grid-cols-2 gap-4 pt-2">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-2"
            >
              <div className="w-10 h-10 rounded-xl bg-yellow-400/15 border border-yellow-400/30 flex items-center justify-center text-yellow-300">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">{item.title}</h3>
              <p className="text-sm text-blue-100/90 leading-relaxed">{item.description}</p>
            </div>
          );
        })}
      </section>

      <section className="rounded-2xl bg-white/5 border border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-white font-bold text-base sm:text-lg inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            Ready to launch your Droplink page?
          </p>
          <p className="text-sm text-blue-200">
            Claim your username in seconds and start sharing for free.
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
