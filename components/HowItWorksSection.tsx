import Link from 'next/link';
import { ArrowRight, Palette, Share2, UserPlus } from 'lucide-react';

const steps = [
  {
    icon: UserPlus,
    step: '01',
    time: '30 sec',
    dir: 'left' as const,
    title: 'Claim Your Handle',
    description:
      'Pick your unique droplink/username and verify your email in seconds. No credit card required.',
  },
  {
    icon: Palette,
    step: '02',
    time: '1 min',
    dir: 'center' as const,
    title: 'Design Your Hub',
    description:
      'Add your links, upload a custom background image or gradient, and preview every change live.',
  },
  {
    icon: Share2,
    step: '03',
    time: 'Instant',
    dir: 'right' as const,
    title: 'Share & Track Growth',
    description:
      'Drop your URL or QR code anywhere and watch country, browser & click insights roll in.',
  },
];

export default function HowItWorksSection() {
  return (
    <section className="bg-bg-alt border-t border-border-subtle overflow-x-clip">
      <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-16 md:py-24">
      <div data-reveal-group className="text-center mb-12 sm:mb-16 space-y-3">
        <p
          data-reveal-item
          className="text-xs font-semibold uppercase tracking-widest text-brand-accent"
        >
          How It Works
        </p>
        <h2
          data-reveal-item
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-text-primary tracking-tight"
        >
          Live in 3 simple steps
        </h2>
        <p data-reveal-item className="text-base sm:text-lg text-text-muted max-w-2xl mx-auto">
          From signup to a high-converting bio page in under two minutes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
        {/* Subtle Horizontal Connector on Desktop */}
        <div
          className="hidden md:block absolute top-14 left-0 right-0 h-px bg-linear-to-r from-transparent via-brand/40 to-transparent pointer-events-none"
          style={{ width: 'calc(100% - 8rem)', left: '4rem' }}
        />

        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.step} data-step-dir={step.dir} className="relative group">
              <div className="h-full bg-surface-1 hover:bg-surface-2 rounded-3xl p-6 sm:p-7 border border-border-subtle hover:border-brand/45 transition duration-300 flex flex-col justify-between relative z-10">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 bg-brand/15 border border-brand/30 rounded-2xl flex items-center justify-center group-hover:scale-105 transition">
                      <Icon className="w-5 h-5 text-brand-accent" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-surface-2 text-text-muted border border-border-subtle">
                        {step.time}
                      </span>
                      <span className="text-lg font-bold font-mono text-text-muted/60">{step.step}</span>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-text-primary mb-2.5">{step.title}</h3>
                  <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-border-subtle flex items-center justify-between text-xs text-text-muted">
                  <span>Step {step.step}</span>
                  <span className="text-brand-accent font-medium opacity-0 group-hover:opacity-100 transition">
                    Ready in {step.time} →
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div data-reveal-group className="text-center mt-12">
        <div data-reveal-item>
          <Link
            href="/signup"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-brand text-text-on-brand text-sm sm:text-base font-semibold rounded-full hover:bg-brand-hover transition"
          >
            Start building now
            <ArrowRight className="w-4 h-4" />
          </Link>
          <p className="text-text-muted text-sm mt-3.5">
            Join 1,000+ creators already using Droplink
          </p>
        </div>
      </div>
      </div>
    </section>
  );
}
