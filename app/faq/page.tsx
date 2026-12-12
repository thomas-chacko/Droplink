import PublicPageShell from '@/components/PublicPageShell';

const FAQS = [
  {
    q: 'How do I verify my email and publish my profile?',
    a: 'After signing up, enter the 6-digit code sent to your email on the Verify Email page. Once verified, your public profile becomes visible.',
  },
  {
    q: 'How many links can I add on the Free plan?',
    a: 'Free plan limits are shown live on the Pricing page and in your Dashboard Links usage meter.',
  },
  {
    q: 'Can I connect my own custom domain?',
    a: 'Yes! Pro and Business users can add custom domains under Dashboard → Domains and verify ownership with a DNS TXT record.',
  },
  {
    q: 'How does analytics retention work?',
    a: 'Free retains 7 days of analytics, Pro retains 90 days (plus CSV export), and Business retains 365 days.',
  },
];

export default function FaqPage() {
  return (
    <PublicPageShell title="Frequently Asked Questions" subtitle="Quick answers about Droplink">
      <div className="space-y-6">
        {FAQS.map((item) => (
          <div key={item.q} className="border-b border-white/10 pb-5 last:border-none last:pb-0">
            <h2 className="text-lg font-bold text-white mb-2">{item.q}</h2>
            <p className="text-blue-200">{item.a}</p>
          </div>
        ))}
      </div>
    </PublicPageShell>
  );
}
