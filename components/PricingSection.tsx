'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Sparkles, Zap } from 'lucide-react';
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
      maxLinks: 2,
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

  return (
    <section className="container mx-auto px-4 sm:px-6 lg:px-12 py-8 md:py-12">
      <div className="text-center mb-10 space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-400/15 border border-yellow-400/30 text-yellow-300 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>One-Time Payment · Lifetime Pro Access</span>
        </div>

        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white">
          Pay once, <span className="text-yellow-400">keep Pro forever</span>
        </h2>
        <p className="text-base sm:text-xl text-blue-200 max-w-2xl mx-auto">
          No recurring monthly subscriptions. Start free or unlock every Pro feature for life with a single one-time payment.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
        {plans.slice(0, 2).map((plan) => {
          const isPopular = plan.key === 'pro';
          const amount = plan.price?.monthly ?? 0;
          const linkLimitLabel =
            plan.limits?.maxLinks === -1
              ? 'Unlimited links & sections'
              : `Up to ${plan.limits?.maxLinks ?? 2} active links`;

          const ctaLabel =
            plan.key === 'free'
              ? 'Get Started Free'
              : 'Unlock Pro Lifetime';

          return (
            <div
              key={plan.key}
              className={`relative rounded-3xl p-7 sm:p-8 border-2 transition-all duration-300 flex flex-col justify-between ${
                isPopular
                  ? 'bg-yellow-400 border-yellow-400 shadow-2xl md:scale-[1.02]'
                  : 'bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15'
              }`}
            >
              {isPopular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-purple-600 text-white px-4 py-1 rounded-full text-xs sm:text-sm font-bold flex items-center gap-1 whitespace-nowrap shadow-lg">
                    <Zap className="w-4 h-4" />
                    Lifetime Deal · Best Value
                  </div>
                </div>
              )}

              <div>
                <h3 className={`text-2xl font-bold mb-2 ${isPopular ? 'text-gray-900' : 'text-white'}`}>
                  {plan.name}
                </h3>

                <p className={`mb-6 text-sm sm:text-base ${isPopular ? 'text-gray-800' : 'text-blue-200'}`}>
                  {plan.description}
                </p>

                <div className="mb-7 flex items-baseline gap-2 flex-wrap">
                  <span className={`text-4xl sm:text-5xl font-extrabold ${isPopular ? 'text-gray-900' : 'text-white'}`}>
                    {formatPrice(amount, plan.price.currency)}
                  </span>
                  <span className={`text-sm sm:text-base font-medium ${isPopular ? 'text-gray-800' : 'text-blue-200'}`}>
                    {amount === 0 ? 'forever' : 'one-time · lifetime access'}
                  </span>
                </div>

                <Link
                  href="/signup"
                  className={`block w-full py-3.5 sm:py-4 rounded-full font-bold text-center mb-7 transition ${
                    isPopular
                      ? 'bg-gray-900 text-white hover:bg-gray-800 shadow-lg'
                      : 'bg-yellow-400 text-gray-900 hover:bg-yellow-300'
                  }`}
                >
                  {ctaLabel}
                </Link>

                <ul className="space-y-3.5 text-sm sm:text-base">
                  <li className="flex items-start gap-3">
                    <Check className={`w-5 h-5 shrink-0 mt-0.5 ${isPopular ? 'text-gray-900' : 'text-yellow-400'}`} />
                    <span className={`font-semibold ${isPopular ? 'text-gray-900' : 'text-white'}`}>
                      {linkLimitLabel}
                    </span>
                  </li>
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Check className={`w-5 h-5 shrink-0 mt-0.5 ${isPopular ? 'text-gray-900' : 'text-yellow-400'}`} />
                      <span className={isPopular ? 'text-gray-900' : 'text-white'}>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-center mt-12 space-y-1">
        <p className="text-blue-200 text-base sm:text-lg">
          {proTrialDays > 0
            ? `Includes a ${proTrialDays}-day free Pro trial in your dashboard — upgrade once to keep it forever.`
            : 'No monthly subscriptions. Pay once and own Pro access forever.'}
        </p>
      </div>
    </section>
  );
}
