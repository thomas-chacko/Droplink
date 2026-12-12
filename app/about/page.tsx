import Link from 'next/link';
import PublicPageShell from '@/components/PublicPageShell';

export default function AboutPage() {
  return (
    <PublicPageShell
      title="About Droplink"
      subtitle="One simple link for creators, teams, and businesses."
    >
      <p>
        Droplink helps creators, developers, and brands bring all their important links, social
        profiles, and content into one fast, customizable landing page.
      </p>
      <p>
        Built with a focus on speed, privacy-friendly analytics, custom domains, and transparent
        pricing, Droplink gives you everything you need to share your work with the world.
      </p>
      <div className="pt-2">
        <Link
          href="/signup"
          className="inline-block px-6 py-3 bg-yellow-400 text-gray-900 font-bold rounded-full hover:bg-yellow-300 transition"
        >
          Create Your Free Page
        </Link>
      </div>
    </PublicPageShell>
  );
}
