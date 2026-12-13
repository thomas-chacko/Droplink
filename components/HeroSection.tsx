import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

function BrandIcon({ name }: { name: 'instagram' | 'facebook' | 'x' | 'linkedin' | 'youtube' | 'github' | 'whatsapp' | 'tiktok' }) {
  switch (name) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-7 sm:h-7 fill-current" aria-hidden="true">
          <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5Zm8.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-7 sm:h-7 fill-current" aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2V11H7.5v3h2.7v8h3.3Z" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-7 sm:h-7 fill-current" aria-hidden="true">
          <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-7 sm:h-7 fill-current" aria-hidden="true">
          <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.54 12 3.54 12 3.54s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-7 sm:h-7 fill-current" aria-hidden="true">
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.07.78 2.15v3.19c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-7 sm:h-7 fill-current" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.76 14.07c-.24.67-1.4 1.29-1.93 1.37-.49.07-1.12.1-1.8-.11-.41-.13-.94-.31-1.62-.6-2.85-1.23-4.71-4.1-4.85-4.29-.14-.19-1.16-1.54-1.16-2.94 0-1.4.73-2.09.99-2.38.26-.29.57-.36.76-.36h.55c.18 0 .41-.07.64.49.24.58.81 1.98.88 2.12.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.12.58.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.41.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.64-.14.26.1 1.66.78 1.94.92.29.14.48.21.55.33.07.12.07.69-.17 1.36Z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-7 sm:h-7 fill-current" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.4a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 3.14 15.7 6.34 6.34 0 0 0 15.82 15.7V8.76a8.26 8.26 0 0 0 4.77 1.52V6.84c-.34 0-.67-.05-1-.15Z" />
        </svg>
      );
  }
}

export default function HeroSection() {
  return (
    <section className="container mx-auto px-4 sm:px-6 lg:px-12 py-6 md:py-10">
      <main className="grid lg:grid-cols-2 gap-10 lg:gap-20 items-center lg:min-h-[600px]">
        {/* Left Side - Text Content */}
        <div className="text-white space-y-6 sm:space-y-8 relative z-10 text-center lg:text-left">
          <div className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm font-semibold text-yellow-300 max-w-full">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="truncate">Pay Once · Lifetime Pro Access · No Monthly Fees</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
            All Your Links
            <br />
            <span className="text-blue-400">In One Place</span>
            <br />
            Share Everywhere
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-blue-200 leading-relaxed max-w-2xl mx-auto lg:mx-0">
            Build a fast, customizable link-in-bio page with custom image &amp; gradient themes, link scheduling, QR codes, and real-time analytics — free forever or Pro for life with a single one-time payment.
          </p>

          <div className="flex justify-center lg:justify-start">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-900 text-lg font-bold rounded-xl hover:bg-blue-50 transition shadow-2xl hover:shadow-blue-500/50 hover:scale-105 transform"
            >
              Start Free
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="flex items-center justify-center lg:justify-start gap-6 pt-4">
            <div>
              <div className="text-3xl font-bold">1,000+</div>
              <div className="text-blue-300 text-sm">Active Users</div>
            </div>
            <div className="w-px h-12 bg-blue-700"></div>
            <div>
              <div className="text-3xl font-bold">5,000+</div>
              <div className="text-blue-300 text-sm">Links Shared</div>
            </div>
          </div>
        </div>

        {/* Right Side - Animated Rings with Icons */}
        <div className="relative flex items-center justify-center h-[320px] sm:h-[400px] lg:h-[600px]">
          {/* Center Text */}
          <div className="absolute z-20 text-center">
            <div className="text-3xl sm:text-5xl font-bold text-white mb-1 sm:mb-2">One Link</div>
            <div className="text-base sm:text-xl text-blue-300">All Platforms</div>
          </div>

          {/* Ring 1 - Inner */}
          <div className="absolute w-48 h-48 sm:w-64 sm:h-64 border-2 border-blue-500/30 rounded-full animate-spin-slow">
            {/* Instagram */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="w-11 h-11 sm:w-14 sm:h-14 bg-linear-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition text-white">
                <BrandIcon name="instagram" />
              </div>
            </div>

            {/* Facebook */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2">
              <div className="w-11 h-11 sm:w-14 sm:h-14 bg-blue-600 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition text-white">
                <BrandIcon name="facebook" />
              </div>
            </div>

            {/* X (Twitter) */}
            <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="w-11 h-11 sm:w-14 sm:h-14 bg-slate-900 border border-white/20 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition text-white">
                <BrandIcon name="x" />
              </div>
            </div>

            {/* LinkedIn */}
            <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2">
              <div className="w-11 h-11 sm:w-14 sm:h-14 bg-blue-700 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition text-white">
                <BrandIcon name="linkedin" />
              </div>
            </div>
          </div>

          {/* Ring 2 - Outer */}
          <div className="absolute w-72 h-72 sm:w-96 sm:h-96 border-2 border-purple-500/20 rounded-full animate-spin-reverse">
            {/* YouTube */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="w-11 h-11 sm:w-14 sm:h-14 bg-red-600 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition text-white">
                <BrandIcon name="youtube" />
              </div>
            </div>

            {/* GitHub */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2">
              <div className="w-11 h-11 sm:w-14 sm:h-14 bg-gray-800 border border-white/15 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition text-white">
                <BrandIcon name="github" />
              </div>
            </div>

            {/* WhatsApp */}
            <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="w-11 h-11 sm:w-14 sm:h-14 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition text-white">
                <BrandIcon name="whatsapp" />
              </div>
            </div>

            {/* TikTok */}
            <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2">
              <div className="w-11 h-11 sm:w-14 sm:h-14 bg-slate-950 border border-pink-500/40 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition text-white">
                <BrandIcon name="tiktok" />
              </div>
            </div>
          </div>

          {/* Glow Effects */}
          <div className="absolute w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
          <div className="absolute w-64 h-64 bg-purple-500/10 rounded-full blur-2xl"></div>
        </div>
      </main>
    </section>
  );
}
