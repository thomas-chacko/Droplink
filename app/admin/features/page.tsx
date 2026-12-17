'use client';

import { useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  Crown,
  Loader2,
  MousePointerClick,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import axiosInstance from '@/axios/config';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  BACKGROUND_EFFECT_OPTIONS,
  BUTTON_STYLE_OPTIONS,
} from '@/lib/theme-presets';
import {
  DEFAULT_FEATURE_GATES,
  type FeatureGatesConfig,
  type FeatureTier,
} from '@/lib/feature-gates-shared';
import { useToastStore } from '@/store/useToastStore';

interface PlanGatesState {
  linkScheduling: FeatureTier;
  removeBranding: FeatureTier;
  premiumThemes: FeatureTier;
}

const DEFAULT_PLAN_GATES: PlanGatesState = {
  linkScheduling: 'pro',
  removeBranding: 'pro',
  premiumThemes: 'pro',
};

function TierSwitch({
  value,
  onChange,
}: {
  value: FeatureTier;
  onChange: (next: FeatureTier) => void;
}) {
  return (
    <div className="inline-flex rounded-lg bg-bg-primary border border-border-subtle p-0.5 shrink-0">
      <button
        type="button"
        onClick={() => onChange('free')}
        className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
          value === 'free'
            ? 'bg-emerald-600 text-white shadow-sm'
            : 'text-text-muted hover:text-text-primary'
        }`}
      >
        Free
      </button>
      <button
        type="button"
        onClick={() => onChange('pro')}
        className={`px-3 py-1 rounded-md text-xs font-semibold transition inline-flex items-center gap-1 ${
          value === 'pro'
            ? 'bg-brand text-text-on-brand shadow-sm'
            : 'text-text-muted hover:text-text-primary'
        }`}
      >
        <Crown className="w-3 h-3" />
        <span>Pro</span>
      </button>
    </div>
  );
}

export default function AdminFeaturesPage() {
  const { addToast } = useToastStore();
  const [featureGates, setFeatureGates] = useState<FeatureGatesConfig>(DEFAULT_FEATURE_GATES);
  const [planGates, setPlanGates] = useState<PlanGatesState>(DEFAULT_PLAN_GATES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    axiosInstance
      .get('/api/admin/features')
      .then((res) => {
        if (res.data?.success && res.data.data) {
          setFeatureGates(res.data.data.featureGates || DEFAULT_FEATURE_GATES);
          setPlanGates(res.data.data.planGates || DEFAULT_PLAN_GATES);
        }
      })
      .catch(() => addToast('Failed to load feature controls', 'error'))
      .finally(() => setLoading(false));
  }, [addToast]);

  const handleSave = async (
    nextFeatures = featureGates,
    nextPlanGates = planGates
  ) => {
    setSaving(true);
    try {
      const res = await axiosInstance.put('/api/admin/features', {
        featureGates: nextFeatures,
        planGates: nextPlanGates,
      });
      if (res.data?.success) {
        addToast('Feature controls saved — live in user UI now', 'success');
      }
    } catch {
      addToast('Failed to update feature controls', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setFeatureGates(DEFAULT_FEATURE_GATES);
    setPlanGates(DEFAULT_PLAN_GATES);
    void handleSave(DEFAULT_FEATURE_GATES, DEFAULT_PLAN_GATES);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-1 border border-border-subtle rounded-2xl p-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-text-primary">
            Feature Access &amp; Pro Controls
          </h1>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            Toggle any feature, background effect, or button style between Free and Pro. Changes apply immediately across User Studio, Public Profiles, and APIs.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            disabled={saving}
            className="px-3.5 py-2.5 rounded-xl bg-surface-2 hover:bg-surface-3 border border-border-subtle text-text-primary text-xs font-semibold inline-flex items-center gap-1.5 transition disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-text-on-brand text-xs font-semibold inline-flex items-center gap-2 transition shadow-lg shadow-blue-900/20 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* Section 1: Background Effects */}
      <section className="bg-surface-1 border border-border-subtle rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border-subtle flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-brand-accent" />
          <div>
            <h2 className="text-sm font-bold text-text-primary">Profile Background Effects</h2>
            <p className="text-xs text-text-muted">
              Control which ambient effects are Free vs Pro (Free users can still Live Preview Pro effects).
            </p>
          </div>
        </div>

        <div className="divide-y divide-border-subtle">
          {BACKGROUND_EFFECT_OPTIONS.filter((fx) => fx.value !== 'none').map((fx) => {
            const key = fx.value as Exclude<typeof fx.value, 'none'>;
            const tier = featureGates.backgroundEffects[key] ?? 'pro';
            return (
              <div
                key={fx.value}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-surface-2/40 transition"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-text-primary">{fx.label}</p>
                  <p className="text-xs text-text-muted">{fx.hint}</p>
                </div>
                <TierSwitch
                  value={tier}
                  onChange={(next) =>
                    setFeatureGates((prev) => ({
                      ...prev,
                      backgroundEffects: { ...prev.backgroundEffects, [key]: next },
                    }))
                  }
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Button Styles */}
      <section className="bg-surface-1 border border-border-subtle rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border-subtle flex items-center gap-2.5">
          <MousePointerClick className="w-4 h-4 text-brand-accent" />
          <div>
            <h2 className="text-sm font-bold text-text-primary">Button Styles &amp; Hover Effects</h2>
            <p className="text-xs text-text-muted">
              Choose which link button styles require Pro vs are available on Free.
            </p>
          </div>
        </div>

        <div className="divide-y divide-border-subtle">
          {BUTTON_STYLE_OPTIONS.map((btn) => {
            const tier = featureGates.buttonStyles[btn.value] ?? 'free';
            return (
              <div
                key={btn.value}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-surface-2/40 transition"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-text-primary">{btn.label}</p>
                  <p className="text-xs text-text-muted">{btn.hint}</p>
                </div>
                <TierSwitch
                  value={tier}
                  onChange={(next) =>
                    setFeatureGates((prev) => ({
                      ...prev,
                      buttonStyles: { ...prev.buttonStyles, [btn.value]: next },
                    }))
                  }
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Platform & Analytics Pro Features */}
      <section className="bg-surface-1 border border-border-subtle rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border-subtle flex items-center gap-2.5">
          <BarChart3 className="w-4 h-4 text-brand-accent" />
          <div>
            <h2 className="text-sm font-bold text-text-primary">Studio, Links &amp; Analytics Features</h2>
            <p className="text-xs text-text-muted">
              Control every core Pro capability across Theme Studio, Links, Analytics, and Settings.
            </p>
          </div>
        </div>

        <div className="divide-y divide-border-subtle">
          {[
            {
              key: 'customBackgroundImage' as const,
              source: 'feature' as const,
              label: 'Custom Background Image',
              desc: 'Upload custom background photos with shadow overlay & blur controls.',
            },
            {
              key: 'customGradients' as const,
              source: 'feature' as const,
              label: 'Custom Gradient Builder',
              desc: 'Pick custom start/end colors and gradient angle.',
            },
            {
              key: 'premiumThemes' as const,
              source: 'plan' as const,
              label: 'Premium Theme Presets',
              desc: 'Unlock Pro theme templates in Theme Studio.',
            },
            {
              key: 'linkScheduling' as const,
              source: 'plan' as const,
              label: 'Link Scheduling',
              desc: 'Set start and end dates for timed link launches.',
            },
            {
              key: 'removeBranding' as const,
              source: 'plan' as const,
              label: 'Remove Droplink Branding',
              desc: 'Hide "Powered by Droplink" footer on public profiles.',
            },
            {
              key: 'weeklyDigest' as const,
              source: 'feature' as const,
              label: 'Weekly Analytics Email Digest',
              desc: 'Automated Monday performance report sent to registered email.',
            },
            {
              key: 'csvExport' as const,
              source: 'feature' as const,
              label: 'Analytics CSV Export',
              desc: 'Download daily views & clicks CSV from Analytics.',
            },
          ].map((item) => {
            const tier =
              item.source === 'feature'
                ? featureGates.features[item.key]
                : planGates[item.key];
            return (
              <div
                key={item.key}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-surface-2/40 transition"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-text-primary">{item.label}</p>
                  <p className="text-xs text-text-muted">{item.desc}</p>
                </div>
                <TierSwitch
                  value={tier}
                  onChange={(next) => {
                    if (item.source === 'feature') {
                      const fKey = item.key;
                      setFeatureGates((prev) => ({
                        ...prev,
                        features: { ...prev.features, [fKey]: next },
                      }));
                    } else {
                      const pKey = item.key;
                      setPlanGates((prev) => ({ ...prev, [pKey]: next }));
                    }
                  }}
                />
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => handleSave()}
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-text-on-brand text-sm font-semibold inline-flex items-center gap-2 transition shadow-lg shadow-blue-900/20 disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Feature Controls'}</span>
        </button>
      </div>
    </div>
  );
}
