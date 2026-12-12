'use client';

import { useEffect, useState } from 'react';
import axiosInstance from '@/axios/config';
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
  trialDays: number;
  limits: PlanLimits;
  prices: PlanPrice[];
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
        if (res.data?.success) setPlans(res.data.data);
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
        description: plan.description,
        trialDays: plan.trialDays,
        limits: plan.limits,
        prices: plan.prices,
      });
      if (res.data?.success) {
        addToast(`${plan.name} plan saved`, 'success');
      }
    } catch {
      addToast('Failed to save plan', 'error');
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <div className="text-slate-400">Loading plans...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Plans & Pricing</h1>
        <p className="text-sm text-slate-400">
          Edit plan limits and per-currency/region prices (amounts in minor units: cents / paise).
        </p>
      </div>

      <div className="space-y-6">
        {plans.map((plan) => (
          <div key={plan._id} className="bg-[#1E293B]/50 border border-white/5 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white uppercase">{plan.key}</h2>
                <p className="text-xs text-slate-400">Changes take effect immediately across the app</p>
              </div>
              <button
                type="button"
                onClick={() => handleSave(plan)}
                disabled={savingId === plan._id}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg disabled:opacity-50"
              >
                {savingId === plan._id ? 'Saving...' : 'Save Plan'}
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Display Name</label>
                <input
                  type="text"
                  value={plan.name}
                  onChange={(e) => updatePlanState(plan._id, (p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#0B1120] border border-white/10 rounded-lg text-sm text-white"
                />
                <p className="text-[11px] text-slate-500 mt-1">Shown on Pricing cards</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Trial Days</label>
                <input
                  type="number"
                  value={plan.trialDays}
                  onChange={(e) =>
                    updatePlanState(plan._id, (p) => ({ ...p, trialDays: Number(e.target.value) || 0 }))
                  }
                  className="w-full px-3 py-2 bg-[#0B1120] border border-white/10 rounded-lg text-sm text-white"
                />
                <p className="text-[11px] text-slate-500 mt-1">Free trial length (0 = no trial)</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Max Links</label>
                <input
                  type="number"
                  value={plan.limits.maxLinks}
                  onChange={(e) =>
                    updatePlanState(plan._id, (p) => ({
                      ...p,
                      limits: { ...p.limits, maxLinks: Number(e.target.value) },
                    }))
                  }
                  className="w-full px-3 py-2 bg-[#0B1120] border border-white/10 rounded-lg text-sm text-white"
                />
                <p className="text-[11px] text-slate-500 mt-1">Active links limit (-1 = unlimited)</p>
              </div>
            </div>

            {/* Boolean limits */}
            <div className="flex flex-wrap gap-4 text-sm">
              {(
                [
                  ['canSchedule', 'Link Scheduling'],
                  ['canRemoveBranding', 'Remove Branding'],
                  ['premiumThemes', 'Premium Themes'],
                  ['apiAccess', 'API Access'],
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

            {/* Prices */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-300">Regional Prices</h3>
                <button
                  type="button"
                  onClick={() =>
                    updatePlanState(plan._id, (p) => ({
                      ...p,
                      prices: [...p.prices, { currency: 'AED', monthly: 0, yearly: 0, regions: ['AE'] }],
                    }))
                  }
                  className="text-xs text-blue-400 hover:text-blue-300"
                >
                  + Add currency row
                </button>
              </div>
              <div className="space-y-2">
                {plan.prices.map((price, idx) => (
                  <div key={idx} className="grid grid-cols-4 gap-2 items-center">
                    <input
                      type="text"
                      value={price.currency}
                      onChange={(e) =>
                        updatePlanState(plan._id, (p) => ({
                          ...p,
                          prices: p.prices.map((pr, i) =>
                            i === idx ? { ...pr, currency: e.target.value.toUpperCase() } : pr
                          ),
                        }))
                      }
                      placeholder="USD"
                      className="px-3 py-1.5 bg-[#0B1120] border border-white/10 rounded-lg text-xs text-white"
                    />
                    <input
                      type="number"
                      value={price.monthly}
                      onChange={(e) =>
                        updatePlanState(plan._id, (p) => ({
                          ...p,
                          prices: p.prices.map((pr, i) =>
                            i === idx ? { ...pr, monthly: Number(e.target.value) || 0 } : pr
                          ),
                        }))
                      }
                      placeholder="Monthly (minor)"
                      className="px-3 py-1.5 bg-[#0B1120] border border-white/10 rounded-lg text-xs text-white"
                    />
                    <input
                      type="number"
                      value={price.yearly}
                      onChange={(e) =>
                        updatePlanState(plan._id, (p) => ({
                          ...p,
                          prices: p.prices.map((pr, i) =>
                            i === idx ? { ...pr, yearly: Number(e.target.value) || 0 } : pr
                          ),
                        }))
                      }
                      placeholder="Yearly (minor)"
                      className="px-3 py-1.5 bg-[#0B1120] border border-white/10 rounded-lg text-xs text-white"
                    />
                    <input
                      type="text"
                      value={price.regions.join(',')}
                      onChange={(e) =>
                        updatePlanState(plan._id, (p) => ({
                          ...p,
                          prices: p.prices.map((pr, i) =>
                            i === idx
                              ? {
                                  ...pr,
                                  regions: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                }
                              : pr
                          ),
                        }))
                      }
                      placeholder="default or IN,AE"
                      className="px-3 py-1.5 bg-[#0B1120] border border-white/10 rounded-lg text-xs text-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
