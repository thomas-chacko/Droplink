'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';

export default function HeroClaimBar() {
  const [handle, setHandle] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = handle.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    router.push(cleaned ? `/signup?username=${encodeURIComponent(cleaned)}` : '/signup');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md mx-auto lg:mx-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 rounded-2xl sm:rounded-full bg-surface-1 border border-border-subtle backdrop-blur-xl focus-within:border-brand-accent/60 transition"
    >
      <div className="flex items-center flex-1 min-w-0 px-3.5 py-2 sm:py-0">
        <span className="text-text-muted text-sm font-mono shrink-0 select-none">droplink/</span>
        <input
          type="text"
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          placeholder="yourname"
          aria-label="Claim your Droplink username"
          className="w-full min-w-0 bg-transparent text-text-primary placeholder:text-text-muted/60 text-sm font-medium focus:outline-none ml-0.5"
        />
      </div>
      <button
        type="submit"
        className="px-5 py-2.5 bg-brand hover:bg-brand-hover text-text-on-brand text-sm font-semibold rounded-xl sm:rounded-full transition inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
      >
        <span>Claim Free</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
}
