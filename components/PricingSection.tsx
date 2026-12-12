'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Zap } from 'lucide-react';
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
    description: 'Perfect for getting started',
    features: ['Custom username', 'Mobile optimized', 'Email support'],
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
    name: 'Pro',
    description: 'For serious creators',
    features: ['Everything in Free', 'Remove Droplink branding', 'Custom gradients & themes', 'Priority support', 'Link scheduling', 'SEO optimization'],
    limits: {
      maxLinks: -1,
      maxTeamSeats: 1,
      analyticsRetentionDays: 90,
      canSchedule: true,
      canRemoveBranding: true,
      premiumThemes: true,
      apiAccess: false,
    },
    trialDays: 14,
    price: { currency: 'USD', monthly: 900, yearly: 9000 },
  },
  {
    key: 'business',
    name: 'Business',
    description: 'For teams and businesses',
    features: ['Everything in Pro', 'Team collaboration', 'Multiple users', 'API access', 'White label', 'Dedicated account manager'],
    limits: {
      maxLinks: -1,
      maxTeamSeats: 5,
      analyticsRetentionDays: 365,
      canSchedule: true,
      canRemoveBranding: true,
      premiumThemes: true,
      apiAccess: true,
    },
    trialDays: 14,
    price: { currency: 'USD', monthly: 2900, yearly: 29000 },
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
  const [currency, setCurrency] = useState<string>('');
  const [availableCurrencies, setAvailableCurrencies] = useState<string[]>(['USD']);
  const [interval, setInterval] = useState<'monthly' | 'yearly'>('monthly');

  useEffect(() => {
    const query = currency ? `?currency=${encodeURIComponent(currency)}` : '';
    fetch(`/api/public/plans${query}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data?.plans?.length) {
          setPlans(json.data.plans);
          setAvailableCurrencies(json.data.availableCurrencies || ['USD']);
          if (!currency && json.data.currency) {
            setCurrency(json.data.currency);
          }
        }
      })
      .catch(() => {});
  }, [currency]);

  return (
    <section className="container mx-auto px-4 sm:px-6 lg:px-12 py-8 md:py-10">
      <div className="text-center mb-10">
        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
          Simple, <span className="text-yellow-400">transparent pricing</span>
        </h2>
        <p className="text-xl text-blue-200 max-w-2xl mx-auto mb-8">
          Start free, upgrade when you need more. No hidden fees, cancel anytime.
        </p>

        {/* Billing Interval & Currency Controls */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div className="inline-flex bg-white/10 border border-white/20 rounded-full p-1">
            <button
              type="button"
              onClick={() => setInterval('monthly')}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${
                interval === 'monthly' ? 'bg-yellow-400 text-gray-900' : 'text-white hover:text-yellow-300'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setInterval('yearly')}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${
                interval === 'yearly' ? 'bg-yellow-400 text-gray-900' : 'text-white hover:text-yellow-300'
              }`}
            >
              Yearly (2 months free)
            </button>
          </div>

          {availableCurrencies.length > 1 && (
            <select
              value={currency || plans[0]?.price.currency || 'USD'}
              onChange={(e) => setCurrency(e.target.value)}
              aria-label="Select currency"
              className="px-3.5 py-2 rounded-full bg-white/10 border border-white/20 text-white text-sm font-medium outline-none"
            >
              {availableCurrencies.map((cur) => (
                <option key={cur} value={cur} className="bg-slate-900 text-white">
                  {cur}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {plans.map((plan) => {
          const isPopular = plan.key === 'pro';
          const amount = interval === 'yearly' ? plan.price.yearly : plan.price.monthly;
          const linkLimitLabel =
            plan.limits?.maxLinks === -1 ? 'Unlimited links' : `Up to ${plan.limits?.maxLinks ?? 2} links`;

          const ctaLabel =
            plan.key === 'free'
              ? 'Get Started'
              : plan.key === 'pro'
                ? plan.trialDays > 0
                  ? `Start ${plan.trialDays}-Day Free Trial`
                  : 'Get Pro'
                : 'Get Business';

          return (
            <div
              key={plan.key}
              className={`relative rounded-3xl p-8 border-2 transition-all duration-300 hover:scale-105 ${
                isPopular
                  ? 'bg-yellow-400 border-yellow-400 shadow-2xl'
                  : 'bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15'
              }`}
            >
              {isPopular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-purple-600 text-white px-4 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                    <Zap className="w-4 h-4" />
                    Most Popular
                  </div>
                </div>
              )}

              <h3 className={`text-2xl font-bold mb-2 ${isPopular ? 'text-gray-900' : 'text-white'}`}>
                {plan.name}
              </h3>

              <p className={`mb-6 ${isPopular ? 'text-gray-700' : 'text-blue-200'}`}>
                {plan.description}
              </p>

              <div className="mb-8">
                <span className={`text-5xl font-bold ${isPopular ? 'text-gray-900' : 'text-white'}`}>
                  {formatPrice(amount, plan.price.currency)}
                </span>
                <span className={`text-lg ${isPopular ? 'text-gray-700' : 'text-blue-200'}`}>
                  /{interval === 'yearly' ? 'year' : 'month'}
                </span>
              </div>

              <Link
                href="/signup"
                className={`block w-full py-4 rounded-full font-bold text-center mb-8 transition ${
                  isPopular
                    ? 'bg-gray-900 text-white hover:bg-gray-800'
                    : 'bg-yellow-400 text-gray-900 hover:bg-yellow-300'
                }`}
              >
                {ctaLabel}
              </Link>

              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <Check className={`w-5 h-5 shrink-0 mt-0.5 ${isPopular ? 'text-gray-900' : 'text-yellow-400'}`} />
                  <span className={`font-semibold ${isPopular ? 'text-gray-900' : 'text-white'}`}>
                    {linkLimitLabel}
                  </span>
                </li>
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Check className={`w-5 h-5 shrink-0 mt-0.5 ${isPopular ? 'text-gray-900' : 'text-yellow-400'}`} />
                    <span className={isPopular ? 'text-gray-800' : 'text-white'}>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {(() => {
        const proTrialDays = plans.find((p) => p.key === 'pro')?.trialDays ?? 14;
        return (
          <div className="text-center mt-16">
            <p className="text-blue-200 text-lg">
              {proTrialDays > 0
                ? `All paid plans include a ${proTrialDays}-day free trial. No credit card required.`
                : 'Simple plans built for creators. Upgrade or cancel anytime.'}
            </p>
          </div>
        );
      })()}
    </section>
  );
}
