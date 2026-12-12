import type { Metadata } from 'next';
import PublicPageShell from '@/components/PublicPageShell';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Learn how Droplink protects your account data and uses privacy-preserving, cookieless analytics without storing raw visitor IP addresses.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <PublicPageShell title="Privacy Policy" subtitle="Last updated: December 2026">
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">1. Information We Collect</h2>
        <p>
          We collect account information you provide (username, email address, profile details, and
          links) as well as privacy-preserving analytics (daily-rotating salted visitor hashes,
          country codes, device types, and referrer hosts). We never store raw visitor IP addresses
          in analytics.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">2. How We Use Your Data</h2>
        <p>
          Your information is used to host your public Droplink profile, authenticate your account,
          send transactional emails (verification codes, password resets), and display aggregate
          analytics in your dashboard.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">3. Your Rights</h2>
        <p>
          You can update or delete your account at any time from Dashboard Settings. For privacy
          inquiries, reach us via the Contact page.
        </p>
      </section>
    </PublicPageShell>
  );
}
