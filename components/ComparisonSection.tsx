import { Check, X } from 'lucide-react';

const OTHER_TOOLS = [
  'Recurring $9–$29/month ($108–$348/yr)',
  'Custom backgrounds locked behind costly tiers',
  'Link scheduling requires expensive upgrades',
  'Heavy scripts & invasive third-party cookies',
  'Cluttered UI filled with upsell popups',
];

const DROPLINK_ADVANTAGES = [
  'Single one-time payment — own Pro forever',
  'Custom background images with overlay & blur',
  'Built-in link scheduling & section headers',
  'Cookieless Country, Browser & OS analytics',
  'Clean, server-rendered minimalist profile',
];

export default function ComparisonSection() {
  return (
    <section className="container mx-auto px-4 sm:px-6 lg:px-12 py-16 md:py-24 border-t border-border-subtle">
      <div data-reveal-group className="max-w-2xl mx-auto text-center mb-12 sm:mb-14 space-y-3">
        <p
          data-reveal-item
          className="text-xs font-semibold uppercase tracking-widest text-brand-accent"
        >
          Why Switch
        </p>
        <h2
          data-reveal-item
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-text-primary tracking-tight"
        >
          Stop renting your bio link every month
        </h2>
        <p data-reveal-item className="text-base text-text-muted">
          Keep your money and your speed. Pay once for Lifetime Pro and never worry about renewals.
        </p>
      </div>

      <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
        <div
          data-slide-left
          className="rounded-3xl bg-surface-1 border border-border-subtle p-6 sm:p-8 space-y-5"
        >
          <div>
            <span className="text-xs font-medium text-text-muted uppercase tracking-wider">
              Traditional Tools
            </span>
            <h3 className="text-xl font-bold text-text-primary mt-1">Monthly Subscriptions</h3>
          </div>
          <ul className="space-y-3.5">
            {OTHER_TOOLS.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-text-muted">
                <X className="w-4 h-4 text-red-400/80 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          data-slide-right
          className="rounded-3xl bg-surface-2 border border-brand/40 p-6 sm:p-8 space-y-5 shadow-[0_0_60px_rgba(20,99,255,0.1)]"
        >
          <div>
            <span className="text-xs font-semibold text-brand-accent uppercase tracking-wider">
              Droplink Pro
            </span>
            <h3 className="text-xl font-bold text-text-primary mt-1">One-Time Lifetime Access</h3>
          </div>
          <ul className="space-y-3.5">
            {DROPLINK_ADVANTAGES.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-text-primary">
                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
