'use client';

import Link from 'next/link';
import { WifiOff, RefreshCw } from 'lucide-react';

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-3xl bg-surface-1 border border-border-subtle p-8 text-center space-y-5 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-brand/15 border border-brand/30 flex items-center justify-center mx-auto">
          <WifiOff className="w-8 h-8 text-brand-accent" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-text-primary">You&apos;re Offline</h1>
          <p className="text-sm text-text-muted leading-relaxed">
            Droplink couldn&apos;t reach the network right now. Check your connection and try again.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-text-on-brand text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl bg-surface-2 hover:bg-surface-3 border border-border-subtle text-text-primary text-sm font-semibold transition"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
