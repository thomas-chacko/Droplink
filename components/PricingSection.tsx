'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Sparkles, Zap } from 'lucide-react';
import { FREE_MAX_LINKS } from '@/constants/enums';
import type { PlanLimits } from '@/types/plan';

interface PublicPlan {
  key: string;
  name: string;
  description?: string;
  features: string[];
  limits: PlanLimits;
  trialDays: number;
  price: {
    currency: string;
    monthly: number;
    yearly: number;
  };
}

const FALLBACK_PLANS: PublicPlan[] = [
  {
    key: 'free',
    name: 'Free',
    description: 'Great for getting started with your bio link',
    features: [
      'Custom username URL',
      '2 free gradient themes',
      '7-day analytics retention',
      'Mobile-optimized profile & QR code',
    ],
    limits: {
      maxLinks: FREE_MAX_LINKS,
      maxTeamSeats: 1,
      analyticsRetentionDays: 7,
      canSchedule: false,
      canRemoveBranding: false,
      premiumThemes: false,
      apiAccess: false,
    },
    trialDays: 0,
    price: { currency: 'USD', monthly: 0, yearly: 0 },
  },
  {
    key: 'pro',
    name: 'Pro Lifetime',
    description: 'Pay once, unlock all Pro features forever — no monthly fees',
    features: [
      'Custom gradients & background images',
      'Image shadow overlay & blur controls',
      'Link scheduling (start & end dates)',
      '365-day analytics & CSV export',
      'Remove Droplink branding',
      'Custom SEO title & meta description',
      'Priority support',
    ],
    limits: {
      maxLinks: -1,
      maxTeamSeats: 1,
      analyticsRetentionDays: 365,
      canSchedule: true,
      canRemoveBranding: true,
      premiumThemes: true,
      apiAccess: false,
    },
    trialDays: 7,
    price: { currency: 'USD', monthly: 199, yearly: 199 },
  },
];

function formatPrice(minorUnits: number, currency: string): string {
  const major = minorUnits / 100;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: major % 1 === 0 ? 0 : 2,
    }).format(major);
  } catch {
    return `${currency} ${major}`;
  }
}

export default function PricingSection() {
  const [plans, setPlans] = useState<PublicPlan[]>(FALLBACK_PLANS);

  useEffect(() => {
    fetch('/api/public/plans', { cache: 'no-store' })
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data?.plans?.length) {
          setPlans(json.data.plans);
        }
      })
      .catch(() => {});
  }, []);

  const proTrialDays = plans.find((p) => p.key === 'pro')?.trialDays ?? 0;
  const regionCurrency =
    plans.find((p) => (p.price?.monthly ?? 0) > 0)?.price?.currency || plans[0]?.price?.currency || 'USD';

  return (
    <section
      data-reveal-group
      className="container mx-auto px-4 sm:px-6 lg:px-12 py-16 md:py-24 border-t border-border-subtle"
    >
      <div data-reveal-item className="text-center mb-12 space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand/15 border border-brand/30 text-brand-accent text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>One-Time Payment · Lifetime Pro Access</span>
        </div>

        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-text-primary tracking-tight">
          Pay once, keep Pro forever
        </h2>
        <p className="text-base sm:text-lg text-text-muted max-w-2xl mx-auto">
          No recurring monthly subscriptions. Start free or unlock every Pro feature for life with a
          single one-time payment.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 sm:gap-8 max-w-4xl mx-auto items-stretch">
        {plans.slice(0, 2).map((plan) => {
          const isPopular = plan.key === 'pro';
          const amount = plan.price?.monthly ?? 0;
          const cardCurrency = amount === 0 ? regionCurrency : plan.price.currency;

          const ctaLabel = plan.key === 'free' ? 'Get Started Free' : 'Unlock Pro Lifetime';

          return (
            <div
              key={plan.key}
              data-reveal-item
              className={`relative rounded-3xl p-7 sm:p-8 border backdrop-blur-md transition-all duration-300 flex flex-col justify-between ${
                isPopular
                  ? 'bg-surface-2 border-brand/50 shadow-[0_0_60px_rgba(20,99,255,0.14)] text-text-primary'
                  : 'bg-surface-1 border-border-subtle text-text-primary'
              }`}
            >
              {isPopular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <div className="bg-brand text-text-on-brand px-4 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shadow-lg">
                    <Zap className="w-3.5 h-3.5" />
                    Lifetime Deal · Best Value
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-2xl font-bold mb-1.5 text-text-primary">
                  {plan.name}
                </h3>

                <p className="mb-6 text-sm sm:text-base text-text-muted">
                  {plan.description}
                </p>

                <div className="mb-7 flex items-baseline gap-2 flex-wrap">
                  <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-text-primary">
                    {formatPrice(amount, cardCurrency)}
                  </span>
                  <span className="text-sm font-medium text-text-muted">
                    {amount === 0 ? 'forever' : 'one-time · lifetime access'}
                  </span>
                </div>

                <Link
                  href="/signup"
                  className={`block w-full py-3.5 rounded-full font-semibold text-center mb-7 transition ${
                    isPopular
                      ? 'bg-brand text-text-on-brand hover:bg-brand-hover shadow-[0_0_25px_rgba(20,99,255,0.35)]'
                      : 'bg-surface-2 text-text-primary hover:bg-surface-3 border border-border-subtle'
                  }`}
                >
                  {ctaLabel}
                </Link>

                {plan.features.length > 0 && (
                  <ul className="space-y-3 text-sm sm:text-base">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <Check className="w-5 h-5 shrink-0 mt-0.5 text-brand-accent" />
                        <span className="text-text-muted">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div data-reveal-item className="text-center mt-10">
        <p className="text-text-muted text-sm sm:text-base">
          {proTrialDays > 0
            ? `Includes a ${proTrialDays}-day free Pro trial in your dashboard — upgrade once to keep it forever.`
            : 'No monthly subscriptions. Pay once and own Pro access forever.'}
        </p>
      </div>
    </section>
  );
}
