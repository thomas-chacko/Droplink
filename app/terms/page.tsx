import type { Metadata } from 'next';
import PublicPageShell from '@/components/PublicPageShell';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Read the Droplink Terms of Service covering acceptable use, account verification, plan limits, and content guidelines.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <PublicPageShell title="Terms of Service" subtitle="Last updated: December 2026">
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">1. Acceptable Use</h2>
        <p>
          You are responsible for the links and content you publish on Droplink. Phishing, malware,
          spam, impersonation, and illegal content are strictly prohibited and may result in link
          removal or account suspension.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">2. Accounts & Plans</h2>
        <p>
          You must verify your email address before publishing your public profile. Plan limits and
          pricing are displayed on the Pricing page and enforced server-side.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">3. Termination</h2>
        <p>
          We may suspend or terminate accounts that violate these terms. You may delete your account
          at any time from Dashboard Settings.
        </p>
      </section>
    </PublicPageShell>
  );
}
