'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Check, Loader2, Lock, Palette, Sparkles, Type } from 'lucide-react';
import axiosInstance from '@/axios/config';
import { GRADIENT_PRESETS, isFreeGradientPreset, resolveGradientCss } from '@/lib/theme-presets';
import { userServices } from '@/services/userServices';
import { useAuthStore } from '@/store/useAuthStore';
import { useToastStore } from '@/store/useToastStore';
import type { ApiErrorLike } from '@/types/api-error';

type ThemeState = {
  bgColor: string;
  textColor: string;
  bgStyle: 'light' | 'dark' | 'gradient';
  buttonStyle: 'rounded' | 'square' | 'outline';
  fontFamily: string;
  gradient: string;
};

interface ThemeTemplate {
  _id: string;
  name: string;
  slug: string;
  isPremium: boolean;
  locked: boolean;
  config: Partial<ThemeState>;
}

const GRADIENT_ANGLES = [
  { label: 'Diagonal ↘ (135°)', value: 135 },
  { label: 'Diagonal ↗ (45°)', value: 45 },
  { label: 'Horizontal → (90°)', value: 90 },
  { label: 'Vertical ↓ (180°)', value: 180 },
  { label: 'Diagonal ↖ (315°)', value: 315 },
];

function parseGradientStops(gradient: string): { angle: number; from: string; to: string } {
  const angleMatch = gradient.match(/(\d+)deg/);
  const hexMatches = gradient.match(/#[0-9a-fA-F]{6}/g);
  return {
    angle: angleMatch ? Number(angleMatch[1]) : 135,
    from: hexMatches?.[0] ?? '#312e81',
    to: hexMatches?.[hexMatches.length - 1] ?? '#4c1d95',
  };
}

const FONT_OPTIONS = [
  { label: 'Inter (Modern Sans)', value: 'Inter, system-ui, sans-serif' },
  { label: 'Poppins (Geometric)', value: 'Poppins, system-ui, sans-serif' },
  { label: 'Space Grotesk (Tech)', value: '"Space Grotesk", system-ui, sans-serif' },
  { label: 'Playfair Display (Serif)', value: '"Playfair Display", Georgia, serif' },
  { label: 'Georgia (Classic Serif)', value: 'Georgia, serif' },
  { label: 'JetBrains Mono (Mono)', value: '"JetBrains Mono", monospace' },
];

export default function ThemePage() {
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const [templates, setTemplates] = useState<ThemeTemplate[]>([]);
  const [theme, setTheme] = useState<ThemeState>({
    bgColor: '#2563eb',
    textColor: '#ffffff',
    bgStyle: 'gradient',
    buttonStyle: 'rounded',
    fontFamily: 'Inter, system-ui, sans-serif',
    gradient: '',
  });
  const [saving, setSaving] = useState(false);
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const username = user?.username || 'user';
  const canUsePremiumThemes = Boolean(user?.limits?.premiumThemes || user?.isPremium);
  const customStops = parseGradientStops(theme.gradient);

  const updateCustomGradient = (next: Partial<{ angle: number; from: string; to: string }>) => {
    if (!canUsePremiumThemes) {
      addToast('Upgrade to Pro to unlock custom gradients', 'error');
      return;
    }
    const merged = { ...customStops, ...next };
    setTheme({
      ...theme,
      bgStyle: 'gradient',
      gradient: `linear-gradient(${merged.angle}deg, ${merged.from} 0%, ${merged.to} 100%)`,
    });
  };

  useEffect(() => {
    userServices
      .getMe()
      .then((res) => {
        if (res.success && res.data?.theme) {
          const t = res.data.theme;
          setTheme({
            bgColor: t.bgColor || '#2563eb',
            textColor: t.textColor || '#ffffff',
            bgStyle: t.bgStyle || 'gradient',
            buttonStyle: t.buttonStyle || 'rounded',
            fontFamily: t.fontFamily || 'Inter, system-ui, sans-serif',
            gradient: t.gradient || '',
          });
        }
      })
      .catch(() => {});

    axiosInstance
      .get('/api/themes')
      .then((res) => {
        if (res.data?.success) setTemplates(res.data.data || []);
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        bgColor: theme.bgColor,
        textColor: theme.textColor,
        bgStyle: theme.bgStyle,
        buttonStyle: theme.buttonStyle,
        fontFamily: theme.fontFamily,
        ...(theme.gradient && (canUsePremiumThemes || isFreeGradientPreset(theme.gradient))
          ? { gradient: theme.gradient }
          : {}),
      };
      const res = await userServices.updateTheme(payload);
      if (res.success) {
        addToast('Theme saved successfully', 'success');
      }
    } catch (err) {
      const apiErr = err as ApiErrorLike;
      addToast(apiErr.response?.data?.message || 'Failed to save theme', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleApplyTemplate = async (template: ThemeTemplate) => {
    if (template.locked) {
      addToast('Upgrade to Pro to unlock premium themes', 'error');
      return;
    }
    setApplyingId(template._id);
    try {
      const res = await axiosInstance.post('/api/themes/apply', { themeId: template._id });
      if (res.data?.success) {
        setTheme((prev) => ({
          ...prev,
          ...template.config,
          bgStyle: template.config.bgStyle || prev.bgStyle,
          buttonStyle: template.config.buttonStyle || prev.buttonStyle,
          gradient:
            template.config.bgStyle === 'gradient'
              ? resolveGradientCss(template.config.gradient || template.name, GRADIENT_PRESETS[1].value)
              : '',
          fontFamily: template.config.fontFamily || prev.fontFamily,
        }));
        addToast(`Applied "${template.name}"`, 'success');
      }
    } catch (err) {
      const apiErr = err as ApiErrorLike;
      addToast(apiErr.response?.data?.message || 'Failed to apply theme', 'error');
    } finally {
      setApplyingId(null);
    }
  };

  const sampleLinks = ['Portfolio', 'Instagram', 'YouTube'];
  const buttonRadius = theme.buttonStyle === 'square' ? 'rounded-md' : 'rounded-xl';

  const previewBgStyle: React.CSSProperties = {
    fontFamily: theme.fontFamily,
    ...(theme.bgStyle === 'gradient'
      ? { background: resolveGradientCss(theme.gradient, GRADIENT_PRESETS[0].value) }
      : theme.bgStyle === 'dark'
        ? { backgroundColor: '#020617' }
        : { backgroundColor: '#f1f5f9' }),
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 items-start">
      {/* Left: Unified Studio Controls */}
      <div className="min-w-0 space-y-6">
        {/* Top Bar */}
        <div className="bg-[#1E293B]/40 border border-white/5 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5 text-blue-400" />
            <div>
              <h2 className="text-base font-bold text-white">Theme Studio</h2>
              <p className="text-xs text-slate-400">Customize colors, gradients, buttons, and typography</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-blue-900/25"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {saving ? 'Saving...' : 'Save Theme'}
          </button>
        </div>

        {/* Optional Quick Presets (only shown when themes exist in DB) */}
        {templates.length > 0 && (
          <div className="bg-[#1E293B]/40 border border-white/5 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Quick Presets</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {templates.map((tpl) => {
                const tplStyle: React.CSSProperties =
                  tpl.config.bgStyle === 'gradient'
                    ? { background: resolveGradientCss(tpl.config.gradient || tpl.name, GRADIENT_PRESETS[1].value) }
                    : tpl.config.bgStyle === 'dark'
                      ? { backgroundColor: '#020617' }
                      : { backgroundColor: '#f8fafc' };

                return (
                  <button
                    key={tpl._id}
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    disabled={applyingId === tpl._id}
                    className="rounded-xl p-2 bg-[#0B1120]/70 border border-white/10 hover:border-blue-400 text-left transition"
                  >
                    <div
                      style={tplStyle}
                      className="h-10 rounded-lg mb-1.5 flex items-center justify-center border border-white/10"
                    >
                      {tpl.locked && <Lock className="w-3.5 h-3.5 text-amber-400" />}
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-medium text-white truncate">{tpl.name}</span>
                      {tpl.isPremium && (
                        <span className="text-[8px] bg-amber-400 text-slate-950 px-1 py-0.5 rounded font-bold shrink-0">
                          PRO
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Customize Appearance */}
        <div className="bg-[#1E293B]/40 border border-white/5 rounded-2xl p-6 space-y-6">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2.5">Background Mode</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: 'light' as const, label: 'Light' },
                { value: 'dark' as const, label: 'Dark' },
                { value: 'gradient' as const, label: 'Gradient' },
              ].map((style) => (
                <button
                  key={style.value}
                  type="button"
                  onClick={() => setTheme({ ...theme, bgStyle: style.value })}
                  className={`py-3 px-4 rounded-xl border text-sm font-medium transition ${
                    theme.bgStyle === style.value
                      ? 'border-blue-500 bg-blue-600/20 text-white'
                      : 'border-white/10 bg-[#0B1120]/50 text-slate-300 hover:border-white/25'
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          {/* Gradients: 2 free presets for everyone, remaining presets + custom builder for Pro */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-medium text-slate-400">Gradient Presets &amp; Custom</label>
              {!canUsePremiumThemes && (
                <span className="text-[10px] bg-amber-400/15 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  PRO Custom
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              {GRADIENT_PRESETS.map((g) => {
                const isLocked = g.isPremium && !canUsePremiumThemes;
                const isSelected =
                  theme.bgStyle === 'gradient' &&
                  (theme.gradient === g.value || (!theme.gradient && g.value === GRADIENT_PRESETS[0].value));

                return (
                  <button
                    key={g.name}
                    type="button"
                    onClick={() => {
                      if (isLocked) {
                        addToast('Upgrade to Pro to unlock this gradient', 'error');
                        return;
                      }
                      setTheme({ ...theme, bgStyle: 'gradient', gradient: g.value });
                    }}
                    style={{ background: g.value }}
                    title={isLocked ? `${g.name} (Pro)` : `${g.name} (Free)`}
                    className={`relative w-12 h-12 rounded-xl border flex items-center justify-center transition ${
                      isSelected && !isLocked
                        ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0F172A]'
                        : 'border-white/15'
                    } ${isLocked ? 'opacity-75' : ''}`}
                  >
                    {isLocked && <Lock className="w-4 h-4 text-amber-300 drop-shadow" />}
                  </button>
                );
              })}
            </div>

            <div
              onClick={() => {
                if (!canUsePremiumThemes) {
                  addToast('Upgrade to Pro to unlock custom gradients', 'error');
                }
              }}
              className={`mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/10 ${
                !canUsePremiumThemes ? 'opacity-65 cursor-not-allowed' : ''
              }`}
            >
              <label className="flex items-center gap-2.5 text-xs text-slate-300">
                <input
                  type="color"
                  value={customStops.from}
                  disabled={!canUsePremiumThemes}
                  onChange={(e) => updateCustomGradient({ from: e.target.value })}
                  aria-label="Gradient start color"
                  className="w-9 h-9 rounded-lg bg-transparent cursor-pointer disabled:cursor-not-allowed"
                />
                <span>Start Color</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-slate-300">
                <input
                  type="color"
                  value={customStops.to}
                  disabled={!canUsePremiumThemes}
                  onChange={(e) => updateCustomGradient({ to: e.target.value })}
                  aria-label="Gradient end color"
                  className="w-9 h-9 rounded-lg bg-transparent cursor-pointer disabled:cursor-not-allowed"
                />
                <span>End Color</span>
              </label>

              <select
                value={GRADIENT_ANGLES.some((a) => a.value === customStops.angle) ? customStops.angle : 135}
                disabled={!canUsePremiumThemes}
                onChange={(e) => updateCustomGradient({ angle: Number(e.target.value) })}
                aria-label="Gradient angle"
                className="col-span-2 sm:col-span-1 px-3 py-2 bg-[#0b1120] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500 disabled:cursor-not-allowed"
              >
                {GRADIENT_ANGLES.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2.5">Accent Color</label>
            <div className="flex flex-wrap gap-3 items-center">
              {['#2563eb', '#7c3aed', '#db2777', '#059669', '#ea580c', '#0891b2'].map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setTheme({ ...theme, bgColor: color })}
                  className={`w-10 h-10 rounded-xl transition ${
                    theme.bgColor === color
                      ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0F172A]'
                      : ''
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
              <input
                type="color"
                value={theme.bgColor}
                onChange={(e) => setTheme({ ...theme, bgColor: e.target.value })}
                aria-label="Custom accent color"
                className="w-10 h-10 rounded-xl bg-transparent cursor-pointer"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">Button Style</label>
              <select
                value={theme.buttonStyle}
                onChange={(e) =>
                  setTheme({ ...theme, buttonStyle: e.target.value as ThemeState['buttonStyle'] })
                }
                className="w-full px-3.5 py-2.5 bg-[#0B1120]/70 border border-white/10 rounded-xl text-sm text-white"
              >
                <option value="rounded">Rounded Pill</option>
                <option value="square">Sharp Square</option>
                <option value="outline">Outline</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5" />
                  Font Family
                </span>
              </label>
              <select
                value={theme.fontFamily}
                onChange={(e) => setTheme({ ...theme, fontFamily: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#0B1120]/70 border border-white/10 rounded-xl text-sm text-white"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Sticky Mobile Live Preview */}
      <div className="flex justify-center lg:sticky lg:top-6">
        <div
          style={previewBgStyle}
          className="w-[300px] rounded-[2.75rem] border-[6px] border-slate-800 shadow-2xl overflow-hidden transition-all"
        >
          <div className="pt-3 pb-2 flex justify-center">
            <div className="w-20 h-5 bg-black rounded-full" />
          </div>

          <div className="px-5 pb-8 pt-4 text-center space-y-4 min-h-[460px] flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-20 h-20 rounded-full mx-auto bg-linear-to-br from-blue-500 to-purple-600 border-2 border-white/30 overflow-hidden relative flex items-center justify-center shadow-lg">
                {user?.avatar ? (
                  <Image src={user.avatar} alt={username} fill className="object-cover" />
                ) : (
                  <span className="text-2xl font-bold text-white">
                    {username.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>

              <h3
                className={`text-lg font-bold ${
                  theme.bgStyle === 'light' ? 'text-slate-900' : 'text-white'
                }`}
              >
                @{username}
              </h3>

              <div className="pt-2 space-y-2.5">
                {sampleLinks.map((title) => (
                  <div
                    key={title}
                    className={`p-3.5 ${buttonRadius} text-xs font-semibold transition ${
                      theme.buttonStyle === 'outline'
                        ? theme.bgStyle === 'light'
                          ? 'border-2 border-slate-900 text-slate-900'
                          : 'border-2 border-white text-white'
                        : theme.bgStyle === 'gradient'
                          ? 'bg-white/20 backdrop-blur-sm text-white'
                          : theme.bgStyle === 'dark'
                            ? 'bg-slate-900 text-white border border-white/10'
                            : 'bg-white text-slate-900 shadow-sm'
                    }`}
                  >
                    {title}
                  </div>
                ))}
              </div>
            </div>

            <div
              className={`pt-4 text-[10px] inline-flex items-center justify-center gap-1 ${
                theme.bgStyle === 'light' ? 'text-slate-500' : 'text-white/70'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Live Preview</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
