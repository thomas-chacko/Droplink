import PublicPageShell from '@/components/PublicPageShell';

export default function CookiesPage() {
  return (
    <PublicPageShell title="Cookie Policy" subtitle="Last updated: December 2026">
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">1. Essential Cookies</h2>
        <p>
          Droplink uses strictly necessary <code className="text-yellow-300">httpOnly</code>{' '}
          session cookies (<code className="text-yellow-300">droplink_session</code> and{' '}
          <code className="text-yellow-300">droplink_refresh</code>) to keep you securely signed in
          and protect against CSRF and unauthorized access.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">2. Managing Cookies</h2>
        <p>
          You can clear cookies or revoke active sessions at any time from your browser settings or
          the Active Sessions section in Dashboard Settings.
        </p>
      </section>
    </PublicPageShell>
  );
}
