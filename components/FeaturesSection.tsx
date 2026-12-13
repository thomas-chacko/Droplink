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
    <section id="features" className="container mx-auto px-4 sm:px-6 lg:px-12 py-16 md:py-24 border-t border-white/[0.06]">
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
                background: 'radial-gradient(circle, rgba(37, 99, 235, 0.14) 0%, transparent 70%)',
              }}
            />
            <div className="relative w-full aspect-[9/18.5] md:aspect-auto md:h-[620px] bg-[#111318] rounded-[2.75rem] p-3 shadow-[0_30px_90px_rgba(0,0,0,0.75)] border border-white/15 overflow-hidden">
              <div className="relative w-full h-full rounded-[2.2rem] overflow-hidden bg-black">
                <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-10 w-20 h-4 bg-black/85 rounded-full border border-white/10 pointer-events-none" />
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
          className="text-white space-y-6 text-center lg:text-left min-w-0"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
            Built for Conversion
          </p>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[1.12]">
            Create and customize your Droplink in minutes
          </h2>

          <p className="text-base sm:text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto lg:mx-0">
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
                  className="p-4 rounded-2xl bg-[#111318] hover:bg-white/[0.04] border border-white/[0.08] transition space-y-1.5 min-w-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-blue-400" />
                    </div>
                    <span className="text-sm font-semibold text-white truncate">{item.label}</span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">{item.detail}</p>
                </div>
              );
            })}
          </div>

          <div className="flex justify-center lg:justify-start pt-2">
            <Link
              href="/signup"
              className="inline-flex justify-center items-center gap-2 px-7 py-3.5 bg-white text-zinc-950 text-sm sm:text-base font-semibold rounded-full hover:bg-zinc-200 transition"
            >
              Get started for free
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
