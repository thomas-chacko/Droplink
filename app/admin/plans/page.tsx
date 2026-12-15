'use client';

import { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import axiosInstance from '@/axios/config';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToastStore } from '@/store/useToastStore';
import type { PlanLimits } from '@/types/plan';

interface PlanPrice {
  currency: string;
  monthly: number;
  yearly: number;
  regions: string[];
}

interface AdminPlan {
  _id: string;
  key: string;
  name: string;
  description?: string;
  features: string[];
  trialDays: number;
  isActive?: boolean;
  limits: PlanLimits;
  prices: PlanPrice[];
}

function getMajorPrice(prices: PlanPrice[], currency: string): string {
  const row = prices.find((p) => p.currency === currency);
  if (!row) return '0';
  return String(Number((row.monthly / 100).toFixed(2)));
}

function upsertRegionPrice(
  prices: PlanPrice[],
  currency: 'INR' | 'USD',
  majorAmount: number
): PlanPrice[] {
  const minor = Math.max(0, Math.round(majorAmount * 100));
  const defaultRegions = currency === 'INR' ? ['IN'] : ['default'];
  const exists = prices.some((p) => p.currency === currency);

  if (exists) {
    return prices.map((p) =>
      p.currency === currency
        ? {
            ...p,
            monthly: minor,
            yearly: minor,
            regions: p.regions.length > 0 ? p.regions : defaultRegions,
          }
        : p
    );
  }

  return [...prices, { currency, monthly: minor, yearly: minor, regions: defaultRegions }];
}

export default function AdminPlansPage() {
  const { addToast } = useToastStore();
  const [plans, setPlans] = useState<AdminPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    axiosInstance
      .get('/api/admin/plans')
      .then((res) => {
        if (res.data?.success) {
          const all: AdminPlan[] = res.data.data || [];
          setPlans(all.filter((p) => p.key === 'free' || p.key === 'pro'));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const updatePlanState = (id: string, updater: (p: AdminPlan) => AdminPlan) => {
    setPlans((prev) => prev.map((p) => (p._id === id ? updater(p) : p)));
  };

  const handleSave = async (plan: AdminPlan) => {
    setSavingId(plan._id);
    try {
      const res = await axiosInstance.put(`/api/admin/plans/${plan._id}`, {
        name: plan.name,
        description: plan.description || '',
        features: plan.features.map((f) => f.trim()).filter(Boolean),
        trialDays: plan.trialDays,
        limits: plan.limits,
        prices: plan.prices,
        isActive: true,
      });
      if (res.data?.success) {
        addToast(`${plan.name} plan saved — live in UI now`, 'success');
      }
    } catch {
      addToast('Failed to save plan', 'error');
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Lifetime Plans &amp; Pricing</h1>
        <p className="text-sm text-text-muted mt-1">
          Configure India (INR ₹) and Global (USD $) one-time pricing, limits, and features. All changes reflect immediately on Pricing &amp; Dashboard.
        </p>
      </div>

      <div className="space-y-6">
        {plans.map((plan) => (
          <div key={plan._id} className="bg-surface-1/50 border border-border-subtle rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xl font-bold text-white uppercase">{plan.key}</h2>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 font-semibold">
                    {plan.key === 'pro' ? 'ONE-TIME LIFETIME' : 'FREE TIER'}
                  </span>
                </div>
                <p className="text-xs text-text-muted mt-0.5">Changes take effect immediately across the app</p>
              </div>
              <button
                type="button"
                onClick={() => handleSave(plan)}
                disabled={savingId === plan._id}
                className="px-5 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                {savingId === plan._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {savingId === plan._id ? 'Saving...' : 'Save Plan'}
              </button>
            </div>

            {/* Name & Description */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Display Name</label>
                <input
                  type="text"
                  value={plan.name}
                  onChange={(e) => updatePlanState(plan._id, (p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
                />
                <p className="text-[11px] text-slate-500 mt-1">Shown on Pricing cards (e.g. Pro Lifetime)</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Tagline / Description</label>
                <input
                  type="text"
                  value={plan.description || ''}
                  onChange={(e) => updatePlanState(plan._id, (p) => ({ ...p, description: e.target.value }))}
                  placeholder="Pay once, unlock all Pro features forever"
                  className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
                />
                <p className="text-[11px] text-slate-500 mt-1">Short subtitle under the plan name</p>
              </div>
            </div>

            {/* India & Global One-Time Pricing */}
            <div className="rounded-xl bg-bg-primary/60 border border-border-subtle p-4 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                One-Time Lifetime Pricing
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    India Price (INR ₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="1"
                    value={getMajorPrice(plan.prices, 'INR')}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      updatePlanState(plan._id, (p) => ({
                        ...p,
                        prices: upsertRegionPrice(p.prices, 'INR', Number.isFinite(val) ? val : 0),
                      }));
                    }}
                    className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Shown automatically to visitors in India (e.g. 49 for ₹49)
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Global Price (USD $)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={getMajorPrice(plan.prices, 'USD')}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      updatePlanState(plan._id, (p) => ({
                        ...p,
                        prices: upsertRegionPrice(p.prices, 'USD', Number.isFinite(val) ? val : 0),
                      }));
                    }}
                    className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Shown to US, UK, UAE, Canada &amp; all other countries (e.g. 1.99 for $1.99)
                  </p>
                </div>
              </div>
            </div>

            {/* Limits */}
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Trial Days</label>
                <input
                  type="number"
                  min={0}
                  value={plan.trialDays}
                  onChange={(e) =>
                    updatePlanState(plan._id, (p) => ({ ...p, trialDays: Number(e.target.value) || 0 }))
                  }
                  className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
                />
                <p className="text-[11px] text-slate-500 mt-1">Free trial length (0 = no trial)</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Max Links</label>
                <input
                  type="number"
                  min={-1}
                  value={plan.limits.maxLinks}
                  onChange={(e) =>
                    updatePlanState(plan._id, (p) => ({
                      ...p,
                      limits: { ...p.limits, maxLinks: Number(e.target.value) },
                    }))
                  }
                  className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
                />
                <p className="text-[11px] text-slate-500 mt-1">Active links limit (-1 = unlimited)</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Analytics Retention (Days)</label>
                <input
                  type="number"
                  min={1}
                  value={plan.limits.analyticsRetentionDays}
                  onChange={(e) =>
                    updatePlanState(plan._id, (p) => ({
                      ...p,
                      limits: { ...p.limits, analyticsRetentionDays: Number(e.target.value) || 7 },
                    }))
                  }
                  className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
                />
                <p className="text-[11px] text-slate-500 mt-1">How many days of views/clicks are kept</p>
              </div>
            </div>

            {/* Editable Features List */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Features Bullet List (one per line)
              </label>
              <textarea
                rows={4}
                value={(plan.features || []).join('\n')}
                onChange={(e) =>
                  updatePlanState(plan._id, (p) => ({
                    ...p,
                    features: e.target.value.split('\n'),
                  }))
                }
                placeholder="Unlimited links&#10;Custom gradients & background images"
                className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Displayed directly inside the Pricing cards on the landing &amp; pricing pages
              </p>
            </div>

            {/* Boolean limits */}
            <div className="flex flex-wrap gap-5 text-sm pt-1">
              {(
                [
                  ['canSchedule', 'Link Scheduling'],
                  ['canRemoveBranding', 'Remove Branding'],
                  ['premiumThemes', 'Premium Themes & Images'],
                ] as const
              ).map(([field, label]) => (
                <label key={field} className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(plan.limits[field])}
                    onChange={(e) =>
                      updatePlanState(plan._id, (p) => ({
                        ...p,
                        limits: { ...p.limits, [field]: e.target.checked },
                      }))
                    }
                    className="rounded"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
