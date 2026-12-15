import Link from 'next/link';
import { ArrowRight, BarChart3, Calendar, Image as ImageIcon, Sparkles } from 'lucide-react';

const FEATURE_PILLS = [
  {
    icon: ImageIcon,
    label: 'Custom Image & Gradient Themes',
    detail: 'Upload background photos with shadow overlay & blur controls.',
  },
  {
    icon: Calendar,
    label: 'Link Scheduling & Sections',
    detail: 'Auto-publish launches and promos on exact dates.',
  },
  {
    icon: BarChart3,
    label: 'Country, Browser & OS Analytics',
    detail: 'Privacy-first visitor insights, CTR, and CSV export.',
  },
  {
    icon: Sparkles,
    label: 'One-Time Lifetime Pro Access',
    detail: 'Pay once and keep every Pro feature forever.',
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="bg-bg-alt border-t border-border-subtle">
      <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-16 md:py-24">
      <div className="flex flex-col-reverse lg:flex-row gap-12 lg:gap-16 items-center">
        {/* Left Side - Linear Parallax Phone Mockup (True 9:18.5 Smartphone Aspect Ratio) */}
        <div
          data-parallax="-45"
          className="relative flex justify-center lg:justify-start w-full lg:w-auto shrink-0"
        >
          <div className="relative w-[300px] sm:w-[320px] md:w-[350px]">
            <div
              className="absolute -inset-8 rounded-full pointer-events-none"
              style={{
                background: 'radial-gradient(circle, rgba(20, 99, 255, 0.16) 0%, transparent 70%)',
              }}
            />
            <div className="relative w-full aspect-[9/18.5] md:aspect-auto md:h-[620px] bg-surface-1 rounded-[2.75rem] p-3 shadow-[0_30px_90px_rgba(0,0,0,0.75)] border border-border-subtle overflow-hidden">
              <div className="relative w-full h-full rounded-[2.2rem] overflow-hidden bg-bg-primary">
                <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-10 w-20 h-4 bg-bg-primary/90 rounded-full border border-border-subtle pointer-events-none" />
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                >
                  <source src="/videos/video.mp4" type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Feature Text */}
        <div
          data-slide-right
          className="text-text-primary space-y-6 text-center lg:text-left min-w-0"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-accent">
            Built for Conversion
          </p>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[1.12]">
            Create and customize your Droplink in minutes
          </h2>

          <p className="text-base sm:text-lg text-text-muted leading-relaxed max-w-2xl mx-auto lg:mx-0">
            Connect all your content across social media, portfolios, stores, and booking links in
            one fast bio page. Customize every detail with gradients, background images, and
            privacy-first analytics.
          </p>

          <div data-pop-group className="grid sm:grid-cols-2 gap-3.5 pt-1 text-left">
            {FEATURE_PILLS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  data-pop-item
                  className="p-4 rounded-2xl bg-surface-1 hover:bg-surface-2 border border-border-subtle transition space-y-1.5 min-w-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-brand/15 border border-brand/30 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-brand-accent" />
                    </div>
                    <span className="text-sm font-semibold text-text-primary truncate">{item.label}</span>
                  </div>
                  <p className="text-xs text-text-muted leading-relaxed">{item.detail}</p>
                </div>
              );
            })}
          </div>

          <div className="flex justify-center lg:justify-start pt-2">
            <Link
              href="/signup"
              className="inline-flex justify-center items-center gap-2 px-7 py-3.5 bg-brand text-text-on-brand text-sm sm:text-base font-semibold rounded-full hover:bg-brand-hover transition"
            >
              Get started for free
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
