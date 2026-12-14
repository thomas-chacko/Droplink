import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, HelpCircle, Mail, ShieldCheck } from 'lucide-react';
import ContactForm from '@/components/ContactForm';
import PublicPageShell from '@/components/PublicPageShell';
import { getPlatformSettings } from '@/lib/platform-settings';

export const metadata: Metadata = {
  title: 'Contact Droplink Support',
  description:
    'Get in touch with the Droplink team for account support, Lifetime Pro billing questions, bug reports, or partnership inquiries.',
  keywords: ['Contact Droplink', 'Droplink support', 'Link in bio customer support'],
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact Droplink Support',
    description: 'Send a message to the Droplink team for support, billing help, or partnerships.',
    url: '/contact',
    type: 'website',
  },
};

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const settings = await getPlatformSettings().catch(() => null);

  return (
    <PublicPageShell
      title="Contact Us"
      subtitle="Have a question, bug report, or partnership inquiry? Send us a message."
    >
      <div className="grid lg:grid-cols-3 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-2">
          <ContactForm />
        </div>

        <aside className="space-y-4 rounded-2xl bg-white/5 border border-white/10 p-5 text-sm">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-semibold text-white">Response Time</h2>
              <p className="text-blue-200/90 mt-0.5">
                We typically reply within 1–2 business days. Pro members receive priority support.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-semibold text-white">Quick Answers</h2>
              <p className="text-blue-200/90 mt-0.5">
                Looking for setup or plan details? Check our{' '}
                <Link href="/faq" className="text-yellow-300 underline hover:text-yellow-200">
                  FAQ page
                </Link>
                .
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-semibold text-white">Already Signed In?</h2>
              <p className="text-blue-200/90 mt-0.5">
                Track tickets directly inside{' '}
                <Link href="/dashboard/support" className="text-yellow-300 underline hover:text-yellow-200">
                  Dashboard Support
                </Link>
                .
              </p>
            </div>
          </div>
          {settings?.supportEmail && (
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h2 className="font-semibold text-white">Direct Email</h2>
                <a
                  href={`mailto:${settings.supportEmail}`}
                  className="text-yellow-300 underline hover:text-yellow-200 break-all"
                >
                  {settings.supportEmail}
                </a>
              </div>
            </div>
          )}
        </aside>
      </div>
    </PublicPageShell>
  );
}
