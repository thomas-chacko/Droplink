import type { Metadata } from 'next';
import Link from 'next/link';
import PublicPageShell from '@/components/PublicPageShell';

export const metadata: Metadata = {
  title: 'Help Center — Setup Guides, Themes & Analytics',
  description:
    'Step-by-step guides for Droplink creators: setting up your bio link page, customizing background images and gradients, tracking country and browser analytics, and contacting support.',
  keywords: ['Droplink help', 'Link in bio guide', 'Droplink setup', 'Theme studio guide'],
  alternates: { canonical: '/help' },
  openGraph: {
    title: 'Droplink Help Center',
    description: 'Guides, setup steps, theme customization tips, and direct support resources for Droplink creators.',
    url: '/help',
    type: 'website',
  },
};

const GUIDES = [
  {
    title: 'Getting Started',
    description:
      'Create an account, verify your email with the 6-digit code, and publish your bio link page in minutes.',
    href: '/faq',
    cta: 'Read FAQs →',
  },
  {
    title: 'Customizing Your Theme & Background Image',
    description:
      'Switch between Light, Dark, Gradient, and Image modes, adjust shadow overlay and blur, and preview changes live.',
    href: '/dashboard/theme',
    cta: 'Open Theme Studio →',
  },
  {
    title: 'Understanding Country & Device Analytics',
    description:
      'Track profile views, link clicks, CTR, countries, browsers, OS, and referrers with privacy-first analytics.',
    href: '/dashboard/analytics',
    cta: 'View Analytics →',
  },
  {
    title: 'Need Direct Support?',
    description:
      'Signed-in users can open a support ticket in their dashboard, or message our team directly.',
    href: '/contact',
    cta: 'Contact Support →',
  },
];

export default function HelpPage() {
  return (
    <PublicPageShell title="Help Center" subtitle="Guides, setup steps, and support resources">
      <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
        {GUIDES.map((guide) => (
          <div key={guide.title} className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-2">
            <h2 className="text-lg font-bold text-white">{guide.title}</h2>
            <p className="text-sm text-blue-200 leading-relaxed">{guide.description}</p>
            <Link href={guide.href} className="text-sm text-yellow-400 font-semibold hover:underline inline-block pt-1">
              {guide.cta}
            </Link>
          </div>
        ))}
      </div>
    </PublicPageShell>
  );
}
