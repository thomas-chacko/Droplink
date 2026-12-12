import Link from 'next/link';
import PublicPageShell from '@/components/PublicPageShell';

export default function HelpPage() {
  return (
    <PublicPageShell title="Help Center" subtitle="Guides and support resources">
      <div className="grid sm:grid-cols-2 gap-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-2">
          <h2 className="text-lg font-bold text-white">Getting Started</h2>
          <p className="text-sm text-blue-200">
            Create an account, verify your email with the 6-digit code, and add your first links.
          </p>
          <Link href="/faq" className="text-sm text-yellow-400 font-semibold hover:underline inline-block">
            Read FAQs →
          </Link>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-2">
          <h2 className="text-lg font-bold text-white">Need Direct Support?</h2>
          <p className="text-sm text-blue-200">
            Signed-in users can open a support ticket in their dashboard, or message us directly.
          </p>
          <Link href="/contact" className="text-sm text-yellow-400 font-semibold hover:underline inline-block">
            Contact Support →
          </Link>
        </div>
      </div>
    </PublicPageShell>
  );
}
