'use client';

import Link from 'next/link';
import { WifiOff, RefreshCw } from 'lucide-react';

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-white flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-3xl bg-[#111318] border border-white/[0.08] p-8 text-center space-y-5 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center mx-auto">
          <WifiOff className="w-8 h-8 text-blue-400" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-white">You&apos;re Offline</h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Droplink couldn&apos;t reach the network right now. Check your connection and try again.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 text-sm font-semibold transition"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
