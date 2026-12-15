import Link from 'next/link';
import { BarChart3, ExternalLink, Image as ImageIcon, MapPin, QrCode, Sparkles } from 'lucide-react';
import HeroClaimBar from '@/components/HeroClaimBar';

export default function HeroSection() {
  return (
    <section className="container mx-auto px-4 sm:px-6 lg:px-12 pt-10 pb-16 md:pt-16 md:pb-24">
      <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        {/* Left Column — Editorial Copy + Claim Bar */}
        <div className="lg:col-span-6 space-y-6 sm:space-y-7 text-center lg:text-left relative z-10">
          <div
            data-hero-reveal
            className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-1 border border-border-subtle text-xs font-medium text-text-muted max-w-full"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-accent shrink-0" />
            <span className="truncate">Pay Once · Lifetime Pro · Zero Monthly Fees</span>
          </div>

          <h1
            data-hero-reveal
            className="text-4xl sm:text-5xl md:text-6xl xl:text-[4.1rem] font-bold tracking-tight leading-[1.06] text-text-primary"
          >
            One clean link.
            <br />
            <span className="text-text-muted">Everything you share.</span>
          </h1>

          <p
            data-hero-reveal
            className="text-base sm:text-lg text-text-muted leading-relaxed max-w-xl mx-auto lg:mx-0"
          >
            Create a fast, minimalist bio page with custom background images, gradient themes, link
            scheduling, QR codes, and cookieless analytics — free forever or Pro for life with a
            single payment.
          </p>

          <div data-hero-reveal className="pt-1 space-y-3">
            <HeroClaimBar />
            <p className="text-xs text-text-muted">
              Free forever · 7-day Pro trial inside ·{' '}
              <Link href="/pricing" className="text-brand-accent hover:text-text-primary underline underline-offset-4">
                See Lifetime Pricing
              </Link>
            </p>
          </div>

          <div
            data-hero-reveal
            className="flex items-center justify-center lg:justify-start gap-8 pt-4 border-t border-border-subtle max-w-md mx-auto lg:mx-0"
          >
            <div>
              <div className="text-2xl font-bold text-text-primary tracking-tight">1,000+</div>
              <div className="text-xs text-text-muted">Creators</div>
            </div>
            <div className="w-px h-8 bg-border-subtle" />
            <div>
              <div className="text-2xl font-bold text-text-primary tracking-tight">5,000+</div>
              <div className="text-xs text-text-muted">Links Shared</div>
            </div>
            <div className="w-px h-8 bg-border-subtle" />
            <div>
              <div className="text-2xl font-bold text-brand-accent tracking-tight">$0/mo</div>
              <div className="text-xs text-text-muted">Subscriptions</div>
            </div>
          </div>
        </div>

        {/* Right Column — Layered Minimalist Phone & Floating Parallax Cards */}
        <div
          data-hero-visual
          className="lg:col-span-6 relative flex items-center justify-center py-4 lg:py-0"
        >
          {/* Soft Ambient Glow (zero GPU blur cost) */}
          <div
            className="absolute w-80 h-80 sm:w-[420px] sm:h-[420px] rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(37, 99, 235, 0.16) 0%, transparent 70%)',
            }}
          />

          {/* Left Floating Parallax Chip: Analytics */}
          <div
            data-parallax="-45"
            className="hidden sm:flex items-center gap-3 absolute left-0 xl:-left-4 top-14 z-30 rounded-2xl bg-surface-2 border border-border-subtle px-4 py-3 shadow-xl"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-text-primary">+42.8% CTR</p>
              <p className="text-[11px] text-text-muted">India · US · UK</p>
            </div>
          </div>

          {/* Right Floating Parallax Chip: Theme Studio */}
          <div
            data-parallax="35"
            className="hidden sm:flex items-center gap-3 absolute right-0 xl:-right-2 bottom-16 z-30 rounded-2xl bg-surface-2 border border-border-subtle px-4 py-3 shadow-xl"
          >
            <div className="w-9 h-9 rounded-xl bg-brand/15 border border-brand/30 flex items-center justify-center text-brand-accent shrink-0">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-text-primary">Custom Image BG</p>
              <p className="text-[11px] text-text-muted">Overlay 45% · Blur 4px</p>
            </div>
          </div>

          {/* Center Minimalist Phone Mockup (True 9:18.5 Smartphone Aspect Ratio) */}
          <div
            data-parallax="-20"
            className="relative z-20 w-[300px] aspect-[9/18.5] md:w-[310px] md:aspect-auto rounded-[2.75rem] bg-surface-1 border border-border-subtle p-3 shadow-[0_30px_90px_rgba(0,0,0,0.75)] flex flex-col"
          >
            <div className="relative flex-1 rounded-[2.2rem] bg-linear-to-b from-surface-3 via-surface-1 to-bg-primary border border-border-subtle overflow-hidden px-5 pt-4 pb-5 flex flex-col justify-between">
              {/* Top Phone Speaker / Notch Pill */}
              <div className="w-20 h-4 bg-bg-primary/90 rounded-full mx-auto mb-3 border border-border-subtle" />

              <div className="flex-1 flex flex-col justify-between">
                <div>
                  {/* Top QR & Handle */}
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-[11px] font-mono text-text-muted">droplink/arjun</span>
                    <span className="p-1.5 rounded-full bg-surface-2 border border-border-subtle text-text-muted">
                      <QrCode className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  {/* Avatar & Bio */}
                  <div className="text-center mb-5">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-brand flex items-center justify-center text-xl font-bold text-text-on-brand shadow-lg mb-3">
                      A
                    </div>
                    <p className="text-base font-bold text-text-primary">Arjun Menon</p>
                    <p className="text-xs text-text-muted mt-0.5">Product Designer &amp; Indie Maker</p>
                    <p className="text-[11px] text-text-muted inline-flex items-center gap-1 mt-1.5">
                      <MapPin className="w-3 h-3" />
                      Kochi, India
                    </p>
                  </div>

                  {/* Link Buttons */}
                  <div className="space-y-2.5">
                    {[
                      { title: 'Design Portfolio', sub: 'Case studies & UI work' },
                      { title: 'YouTube Channel', sub: 'Weekly desk setups' },
                      { title: 'Book a 1:1 Call', sub: 'Available this week' },
                      { title: 'WhatsApp Community', sub: '1,200+ creators' },
                    ].map((item) => (
                      <div
                        key={item.title}
                        className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-surface-2 hover:bg-surface-3 border border-border-subtle transition"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-text-primary truncate">{item.title}</p>
                          <p className="text-[10px] text-text-muted truncate">{item.sub}</p>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-text-muted shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 text-center">
                  <span className="text-[10px] text-text-muted/70">Clean · Fast · Mobile-First</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
