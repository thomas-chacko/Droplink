'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BookmarkPlus, Check, Crown, ImageIcon, Loader2, Lock, Palette, RotateCcw, Sparkles, Trash2, Type, Upload, X } from 'lucide-react';
import axiosInstance from '@/axios/config';
import { StudioWithPreviewSkeleton } from '@/components/ui/Skeleton';
import {
  BACKGROUND_EFFECT_OPTIONS,
  BUTTON_STYLE_OPTIONS,
  FONT_OPTIONS,
  GRADIENT_PRESETS,
  getButtonClasses,
  getGoogleFontHref,
  isFreeGradientPreset,
  resolveGradientCss,
  type BackgroundEffectKey,
  type ButtonStyleKey,
} from '@/lib/theme-presets';
import {
  DEFAULT_FEATURE_GATES,
  isBackgroundEffectPro,
  isButtonStylePro,
  type FeatureGatesConfig,
} from '@/lib/feature-gates-shared';
import ProfileEffectOverlay from '@/components/ProfileEffectOverlay';
import { userServices } from '@/services/userServices';
import { useAuthStore } from '@/store/useAuthStore';
import { useToastStore } from '@/store/useToastStore';
import type { ApiErrorLike } from '@/types/api-error';

type ThemeState = {
  bgColor: string;
  textColor: string;
  bgStyle: 'light' | 'dark' | 'gradient' | 'image';
  buttonStyle: ButtonStyleKey;
  backgroundEffect: BackgroundEffectKey;
  fontFamily: string;
  gradient: string;
  backgroundImage: string;
  backgroundOverlay: number;
  backgroundBlur: number;
};

interface ThemeTemplate {
  _id: string;
  name: string;
  slug: string;
  isPremium: boolean;
  locked: boolean;
  config: Partial<ThemeState>;
}

interface SavedUserTemplate {
  _id: string;
  name: string;
  config: Partial<ThemeState>;
  createdAt?: string;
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

export default function ThemePage() {
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const [templates, setTemplates] = useState<ThemeTemplate[]>([]);
  const [theme, setTheme] = useState<ThemeState>({
    bgColor: '#2563eb',
    textColor: '#ffffff',
    bgStyle: 'gradient',
    buttonStyle: 'rounded',
    backgroundEffect: 'none',
    fontFamily: 'Inter, system-ui, sans-serif',
    gradient: '',
    backgroundImage: '',
    backgroundOverlay: 45,
    backgroundBlur: 0,
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadingBg, setUploadingBg] = useState(false);
  const [savedTheme, setSavedTheme] = useState<ThemeState | null>(null);
  const [savedTemplates, setSavedTemplates] = useState<SavedUserTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [previewingLockedTemplate, setPreviewingLockedTemplate] = useState(false);
  const [activeTab, setActiveTab] = useState<'customize' | 'saved'>('customize');
  const [showSaveTemplateForm, setShowSaveTemplateForm] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [deletingTemplateId, setDeletingTemplateId] = useState<string | null>(null);
  const [featureGates, setFeatureGates] = useState<FeatureGatesConfig>(DEFAULT_FEATURE_GATES);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const localBlobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (localBlobUrlRef.current) {
        URL.revokeObjectURL(localBlobUrlRef.current);
      }
    };
  }, []);

  const username = user?.username || 'user';
  const isProUser = Boolean(user?.limits?.premiumThemes || user?.isPremium);
  const customStops = parseGradientStops(theme.gradient);

  const canSaveCustomImage = isProUser || featureGates.features.customBackgroundImage === 'free';
  const canSaveCustomGradient = isProUser || featureGates.features.customGradients === 'free';

  const isProPreviewActive =
    !isProUser &&
    (previewingLockedTemplate ||
      isBackgroundEffectPro(featureGates, theme.backgroundEffect) ||
      isButtonStylePro(featureGates, theme.buttonStyle) ||
      (theme.bgStyle === 'image' && featureGates.features.customBackgroundImage === 'pro') ||
      (theme.bgStyle === 'gradient' &&
        Boolean(theme.gradient) &&
        !isFreeGradientPreset(theme.gradient) &&
        featureGates.features.customGradients === 'pro'));

  const updateCustomGradient = (next: Partial<{ angle: number; from: string; to: string }>) => {
    const merged = { ...customStops, ...next };
    setSelectedTemplateId(null);
    setPreviewingLockedTemplate(false);
    setTheme({
      ...theme,
      bgStyle: 'gradient',
      gradient: `linear-gradient(${merged.angle}deg, ${merged.from} 0%, ${merged.to} 100%)`,
    });
  };

  useEffect(() => {
    Promise.all([
      userServices.getMe().catch(() => null),
      axiosInstance.get('/api/themes').catch(() => null),
      fetch('/api/public/features', { cache: 'no-store' })
        .then((r) => r.json())
        .catch(() => null),
      axiosInstance.get('/api/me/templates').catch(() => null),
    ])
      .then(([meRes, themesRes, featuresRes, savedRes]) => {
        if (featuresRes?.success && featuresRes.data?.featureGates) {
          setFeatureGates(featuresRes.data.featureGates);
        }
        if (savedRes?.data?.success && Array.isArray(savedRes.data.data)) {
          setSavedTemplates(savedRes.data.data);
        }
        if (meRes?.success && meRes.data?.theme) {
          const t = meRes.data.theme;
          const loadedTheme: ThemeState = {
            bgColor: t.bgColor || '#2563eb',
            textColor: t.textColor || '#ffffff',
            bgStyle: t.bgStyle || 'gradient',
            buttonStyle: t.buttonStyle || 'rounded',
            backgroundEffect: t.backgroundEffect || 'none',
            fontFamily: t.fontFamily || 'Inter, system-ui, sans-serif',
            gradient: t.gradient || '',
            backgroundImage: t.backgroundImage || '',
            backgroundOverlay: typeof t.backgroundOverlay === 'number' ? t.backgroundOverlay : 45,
            backgroundBlur: typeof t.backgroundBlur === 'number' ? t.backgroundBlur : 0,
          };
          setTheme(loadedTheme);
          setSavedTheme(loadedTheme);
        }
        if (themesRes?.data?.success) setTemplates(themesRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleBgImageUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      addToast('Please upload an image file (JPG, PNG, WEBP, or GIF)', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('Image size must be 5 MB or smaller', 'error');
      return;
    }
    if (!canSaveCustomImage) {
      if (localBlobUrlRef.current) {
        URL.revokeObjectURL(localBlobUrlRef.current);
      }
      const previewUrl = URL.createObjectURL(file);
      localBlobUrlRef.current = previewUrl;
      setSelectedTemplateId(null);
      setPreviewingLockedTemplate(false);
      setTheme((prev) => ({ ...prev, bgStyle: 'image', backgroundImage: previewUrl }));
      addToast('Previewing background image locally. Upgrade to Pro to publish.', 'success');
      if (bgInputRef.current) bgInputRef.current.value = '';
      return;
    }
    setUploadingBg(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', 'themes');
      if (theme.backgroundImage) {
        formData.append('oldUrl', theme.backgroundImage);
      }
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.message || 'Upload failed');
      }
      const url = data?.data?.secure_url || data?.data?.url;
      if (url) {
        setTheme((prev) => ({ ...prev, bgStyle: 'image', backgroundImage: url }));
        addToast('Background image uploaded. Click Save Theme to apply.', 'success');
      } else {
        addToast('Upload succeeded but no image URL was returned', 'error');
      }
    } catch (err) {
      const apiErr = err as ApiErrorLike & Error;
      addToast(apiErr.response?.data?.message || apiErr.message || 'Failed to upload image', 'error');
    } finally {
      setUploadingBg(false);
      if (bgInputRef.current) bgInputRef.current.value = '';
    }
  };

  const handleSave = async () => {
    if (theme.bgStyle === 'image' && !theme.backgroundImage) {
      addToast('Please upload a background image first', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        bgColor: theme.bgColor,
        textColor: theme.textColor,
        bgStyle: theme.bgStyle,
        buttonStyle: theme.buttonStyle,
        fontFamily: theme.fontFamily,
        ...(theme.gradient && (canSaveCustomGradient || isFreeGradientPreset(theme.gradient))
          ? { gradient: theme.gradient }
          : {}),
        ...(isProUser || !isBackgroundEffectPro(featureGates, theme.backgroundEffect)
          ? { backgroundEffect: theme.backgroundEffect }
          : {}),
        ...(canSaveCustomImage
          ? {
              backgroundImage: theme.backgroundImage,
              backgroundOverlay: theme.backgroundOverlay,
              backgroundBlur: theme.backgroundBlur,
            }
          : {}),
      };
      const res = await userServices.updateTheme(payload);
      if (res.success) {
        setSavedTheme(theme);
        addToast('Theme saved successfully', 'success');
      }
    } catch (err) {
      const apiErr = err as ApiErrorLike;
      addToast(apiErr.response?.data?.message || 'Failed to save theme', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleApplyTemplate = (template: ThemeTemplate) => {
    setSelectedTemplateId(template._id);
    setPreviewingLockedTemplate(Boolean(template.locked));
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
    if (template.locked) {
      addToast(`Previewing "${template.name}" (Pro). Upgrade to save!`, 'success');
    }
  };

  const handleResetPreview = () => {
    setSelectedTemplateId(null);
    setPreviewingLockedTemplate(false);
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      setTheme({
        bgColor: '#2563eb',
        textColor: '#ffffff',
        bgStyle: 'gradient',
        buttonStyle: 'rounded',
        backgroundEffect: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
        gradient: '',
        backgroundImage: '',
        backgroundOverlay: 45,
        backgroundBlur: 0,
      });
    }
  };

  const handleApplySavedTemplate = async (tpl: SavedUserTemplate) => {
    const nextTheme: ThemeState = {
      bgColor: tpl.config.bgColor || '#2563eb',
      textColor: tpl.config.textColor || '#ffffff',
      bgStyle: tpl.config.bgStyle || 'gradient',
      buttonStyle: tpl.config.buttonStyle || 'rounded',
      backgroundEffect: tpl.config.backgroundEffect || 'none',
      fontFamily: tpl.config.fontFamily || 'Inter, system-ui, sans-serif',
      gradient: tpl.config.gradient || '',
      backgroundImage: tpl.config.backgroundImage || '',
      backgroundOverlay:
        typeof tpl.config.backgroundOverlay === 'number' ? tpl.config.backgroundOverlay : 45,
      backgroundBlur:
        typeof tpl.config.backgroundBlur === 'number' ? tpl.config.backgroundBlur : 0,
    };

    setSelectedTemplateId(null);
    setPreviewingLockedTemplate(false);
    setTheme(nextTheme);

    const needsPro =
      !isProUser &&
      (isBackgroundEffectPro(featureGates, nextTheme.backgroundEffect) ||
        isButtonStylePro(featureGates, nextTheme.buttonStyle) ||
        (nextTheme.bgStyle === 'image' && featureGates.features.customBackgroundImage === 'pro') ||
        (nextTheme.bgStyle === 'gradient' &&
          Boolean(nextTheme.gradient) &&
          !isFreeGradientPreset(nextTheme.gradient) &&
          featureGates.features.customGradients === 'pro'));

    if (needsPro) {
      addToast(`Previewing "${tpl.name}" (Pro). Upgrade to publish!`, 'success');
      return;
    }

    setSaving(true);
    try {
      const res = await userServices.updateTheme(nextTheme);
      if (res.success) {
        setSavedTheme(nextTheme);
        addToast(`Applied & saved "${tpl.name}"`, 'success');
      }
    } catch (err) {
      const apiErr = err as ApiErrorLike;
      addToast(apiErr.response?.data?.message || 'Failed to apply template', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAsTemplate = async () => {
    const trimmed = templateName.trim();
    if (!trimmed) {
      addToast('Please enter a template name', 'error');
      return;
    }
    setSavingTemplate(true);
    try {
      const res = await axiosInstance.post('/api/me/templates', {
        name: trimmed,
        config: theme,
      });
      if (res.data?.success && res.data.data) {
        setSavedTemplates((prev) => [res.data.data as SavedUserTemplate, ...prev]);
        setTemplateName('');
        setShowSaveTemplateForm(false);
        addToast(`Saved template "${trimmed}"`, 'success');
      }
    } catch (err) {
      const apiErr = err as ApiErrorLike;
      addToast(apiErr.response?.data?.message || 'Failed to save template', 'error');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteSavedTemplate = async (id: string) => {
    setDeletingTemplateId(id);
    try {
      const res = await axiosInstance.delete(`/api/me/templates/${id}`);
      if (res.data?.success) {
        setSavedTemplates((prev) => prev.filter((t) => t._id !== id));
        addToast('Template deleted', 'success');
      }
    } catch (err) {
      const apiErr = err as ApiErrorLike;
      addToast(apiErr.response?.data?.message || 'Failed to delete template', 'error');
    } finally {
      setDeletingTemplateId(null);
    }
  };

  const googleFontHref = getGoogleFontHref(theme.fontFamily);

  useEffect(() => {
    if (!googleFontHref) return;
    let linkEl = document.querySelector('link[data-droplink-font="studio"]') as HTMLLinkElement | null;
    if (!linkEl) {
      linkEl = document.createElement('link');
      linkEl.rel = 'stylesheet';
      linkEl.setAttribute('data-droplink-font', 'studio');
      document.head.appendChild(linkEl);
    }
    linkEl.href = googleFontHref;
  }, [googleFontHref]);

  const sampleLinks = ['Portfolio', 'Instagram', 'YouTube'];
  const previewButtonClasses = getButtonClasses(theme.buttonStyle, theme.bgStyle);

  const previewBgStyle: React.CSSProperties = {
    fontFamily: theme.fontFamily,
    ...(theme.bgStyle === 'gradient'
      ? { background: resolveGradientCss(theme.gradient, GRADIENT_PRESETS[0].value) }
      : theme.bgStyle === 'dark'
        ? { backgroundColor: '#020617' }
        : { backgroundColor: '#f1f5f9' }),
  };

  if (loading) {
    return <StudioWithPreviewSkeleton />;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 items-start">
      {/* Left: Unified Studio Controls */}
      <div className="min-w-0 space-y-6">
        {/* Top Bar */}
        <div className="bg-surface-1/40 border border-border-subtle rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Palette className="w-5 h-5 text-brand-accent" />
              <div>
                <h2 className="text-base font-bold text-white">Theme Studio</h2>
                <p className="text-xs text-text-muted">
                  {isProPreviewActive
                    ? 'Pro preview active — test any effect live, upgrade to publish'
                    : 'Customize colors, gradients, buttons, and typography'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowSaveTemplateForm((v) => !v)}
                className="px-3.5 py-2.5 bg-surface-2 hover:bg-surface-3 border border-border-subtle text-text-primary rounded-xl transition text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <BookmarkPlus className="w-3.5 h-3.5 text-brand-accent" />
                <span>Save Template</span>
              </button>

              {isProPreviewActive ? (
                <>
                  <button
                    type="button"
                    onClick={handleResetPreview}
                    className="px-3.5 py-2.5 bg-surface-2 hover:bg-surface-3 border border-border-subtle text-text-primary rounded-xl transition text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                  <Link
                    href="/pricing"
                    className="px-4 sm:px-5 py-2.5 bg-brand hover:bg-brand-hover text-text-on-brand rounded-xl transition text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-lg shadow-blue-900/25"
                  >
                    <Crown className="w-4 h-4" />
                    <span>Upgrade to Save Pro</span>
                  </Link>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="px-4 sm:px-5 py-2.5 bg-brand hover:bg-brand-hover text-white rounded-xl transition text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50 shadow-lg shadow-blue-900/25"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  {saving ? 'Saving...' : 'Save'}
                </button>
              )}
            </div>
          </div>

          {showSaveTemplateForm && (
            <div className="pt-3 border-t border-border-subtle flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={templateName}
                maxLength={40}
                onChange={(e) => setTemplateName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void handleSaveAsTemplate();
                  }
                }}
                placeholder="Template name (e.g. Dark Sakura, Minimal White)"
                className="flex-1 px-3.5 py-2 bg-bg-primary border border-border-subtle rounded-xl text-xs text-white placeholder:text-text-muted/60 focus:outline-none focus:border-brand-accent"
              />
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSaveAsTemplate}
                  disabled={savingTemplate}
                  className="px-4 py-2 bg-brand hover:bg-brand-hover text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  {savingTemplate && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{savingTemplate ? 'Saving...' : 'Confirm'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowSaveTemplateForm(false)}
                  className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3 border border-border-subtle text-text-muted hover:text-white"
                  aria-label="Cancel save template"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Studio Mode Tabs */}
        <div className="inline-flex rounded-xl bg-surface-1 border border-border-subtle p-1">
          <button
            type="button"
            onClick={() => setActiveTab('customize')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === 'customize'
                ? 'bg-brand text-text-on-brand shadow-sm'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            Customize
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition inline-flex items-center gap-1.5 ${
              activeTab === 'saved'
                ? 'bg-brand text-text-on-brand shadow-sm'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            <span>Saved Templates</span>
            <span className="px-1.5 py-0.5 rounded-md bg-white/15 text-[10px]">
              {savedTemplates.length}
            </span>
          </button>
        </div>

        {activeTab === 'saved' ? (
          <div className="bg-surface-1/40 border border-border-subtle rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">Your Saved Templates</h3>
                <p className="text-xs text-text-muted">
                  Click any saved template to load it into the Live Preview, then click Save to publish.
                </p>
              </div>
            </div>

            {savedTemplates.length === 0 ? (
              <div className="py-10 text-center space-y-3 border border-dashed border-border-subtle rounded-xl">
                <p className="text-sm text-text-muted">You haven&apos;t saved any templates yet.</p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('customize');
                    setShowSaveTemplateForm(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>Save Current Design as Template</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {savedTemplates.map((tpl) => {
                  const cfg = tpl.config || {};
                  const cardBg: React.CSSProperties =
                    cfg.bgStyle === 'gradient'
                      ? { background: resolveGradientCss(cfg.gradient, GRADIENT_PRESETS[0].value) }
                      : cfg.bgStyle === 'dark'
                        ? { backgroundColor: '#020617' }
                        : cfg.bgStyle === 'image' && cfg.backgroundImage
                          ? {
                              backgroundImage: `url(${cfg.backgroundImage})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                            }
                          : { backgroundColor: '#f1f5f9' };

                  return (
                    <div
                      key={tpl._id}
                      className="rounded-xl border border-border-subtle bg-bg-primary/70 p-3 flex flex-col gap-3 hover:border-brand-accent/60 transition"
                    >
                      <button
                        type="button"
                        onClick={() => handleApplySavedTemplate(tpl)}
                        className="text-left space-y-2.5 w-full"
                      >
                        <div
                          style={cardBg}
                          className="h-20 rounded-lg border border-border-subtle relative overflow-hidden flex items-center justify-center p-3"
                        >
                          <div
                            className={`px-3 py-1.5 text-[11px] font-semibold ${getButtonClasses(
                              cfg.buttonStyle,
                              cfg.bgStyle
                            )}`}
                          >
                            {tpl.name}
                          </div>
                          {cfg.backgroundEffect && cfg.backgroundEffect !== 'none' && (
                            <span className="absolute top-1.5 right-1.5 text-[9px] uppercase px-1.5 py-0.5 rounded bg-black/60 text-white font-semibold">
                              {cfg.backgroundEffect}
                            </span>
                          )}
                        </div>
                      </button>

                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white truncate">{tpl.name}</p>
                          <p className="text-[10px] text-text-muted capitalize truncate">
                            {cfg.bgStyle || 'gradient'} · {cfg.buttonStyle || 'rounded'}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleApplySavedTemplate(tpl)}
                            className="px-2.5 py-1.5 rounded-lg bg-surface-2 hover:bg-brand text-xs font-semibold text-white transition"
                          >
                            Apply
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSavedTemplate(tpl._id)}
                            disabled={deletingTemplateId === tpl._id}
                            className="p-1.5 rounded-lg bg-surface-2 hover:bg-red-500/20 text-text-muted hover:text-red-400 transition disabled:opacity-40"
                            title="Delete template"
                          >
                            {deletingTemplateId === tpl._id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <>

        {/* Optional Quick Presets (only shown when themes exist in DB) */}
        {templates.length > 0 && (
          <div className="bg-surface-1/40 border border-border-subtle rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Quick Presets</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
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
                    className={`rounded-xl p-2 bg-bg-primary/70 border text-left transition ${
                      selectedTemplateId === tpl._id
                        ? 'border-brand-accent ring-1 ring-brand-accent/50'
                        : 'border-border-subtle hover:border-brand-accent/70'
                    }`}
                  >
                    <div
                      style={tplStyle}
                      className="h-10 rounded-lg mb-1.5 flex items-center justify-center border border-border-subtle"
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
        <div className="bg-surface-1/40 border border-border-subtle rounded-2xl p-6 space-y-6">
          <div>
            <label className="block text-xs font-medium text-text-muted mb-2.5">Background Mode</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { value: 'light' as const, label: 'Light', pro: false },
                { value: 'dark' as const, label: 'Dark', pro: false },
                { value: 'gradient' as const, label: 'Gradient', pro: false },
                { value: 'image' as const, label: 'Image', pro: true },
              ].map((style) => {
                const locked = style.pro && !canSaveCustomImage;
                return (
                  <button
                    key={style.value}
                    type="button"
                    onClick={() => {
                      setSelectedTemplateId(null);
                      setPreviewingLockedTemplate(false);
                      setTheme({ ...theme, bgStyle: style.value });
                    }}
                    className={`py-3 px-4 rounded-xl border text-sm font-medium transition inline-flex items-center justify-center gap-1.5 ${
                      theme.bgStyle === style.value
                        ? 'border-blue-500 bg-brand/20 text-white'
                        : 'border-border-subtle bg-bg-primary/50 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <span>{style.label}</span>
                    {locked && <Lock className="w-3.5 h-3.5 text-amber-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Background Image Controls (Pro) */}
          {theme.bgStyle === 'image' && (
            <div className="rounded-xl bg-white/[0.02] border border-border-subtle p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {theme.backgroundImage ? (
                    <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-white/15 shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={theme.backgroundImage}
                        alt="Background preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <ImageIcon className="w-4 h-4 text-brand-accent" />
                  )}
                  <span className="text-xs font-semibold text-white">Background Image</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={bgInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleBgImageUpload(file);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => bgInputRef.current?.click()}
                    disabled={uploadingBg}
                    className="px-3.5 py-2 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {uploadingBg ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    {uploadingBg ? 'Uploading...' : theme.backgroundImage ? 'Change Image' : 'Upload Image'}
                  </button>
                  {theme.backgroundImage && (
                    <button
                      type="button"
                      onClick={() => setTheme({ ...theme, backgroundImage: '' })}
                      className="p-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 transition"
                      title="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1.5">
                    <span>Shadow Overlay</span>
                    <span className="font-mono text-blue-300">{theme.backgroundOverlay}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={85}
                    value={theme.backgroundOverlay}
                    onChange={(e) =>
                      setTheme({ ...theme, backgroundOverlay: Number(e.target.value) })
                    }
                    className="w-full accent-blue-500 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1.5">
                    <span>Background Blur</span>
                    <span className="font-mono text-blue-300">{theme.backgroundBlur}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={16}
                    value={theme.backgroundBlur}
                    onChange={(e) =>
                      setTheme({ ...theme, backgroundBlur: Number(e.target.value) })
                    }
                    className="w-full accent-blue-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Custom Gradient Builder (shown when Background Mode is Gradient, no duplicate preset row) */}
          {theme.bgStyle === 'gradient' && (
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-medium text-text-muted">Custom Gradient</label>
                {!canSaveCustomGradient && (
                  <span className="text-[10px] bg-amber-400/15 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    PRO
                  </span>
                )}
              </div>

              {templates.length === 0 && (
                <div className="flex flex-wrap gap-3 mb-3">
                  {GRADIENT_PRESETS.filter((g) => !g.isPremium).map((g) => {
                    const isSelected =
                      theme.gradient === g.value || (!theme.gradient && g.value === GRADIENT_PRESETS[0].value);
                    return (
                      <button
                        key={g.name}
                        type="button"
                        onClick={() => setTheme({ ...theme, bgStyle: 'gradient', gradient: g.value })}
                        style={{ background: g.value }}
                        title={`${g.name} (Free)`}
                        className={`w-11 h-11 rounded-xl border transition ${
                          isSelected
                            ? 'ring-2 ring-white ring-offset-2 ring-offset-[#111318]'
                            : 'border-white/15'
                        }`}
                      />
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-white/[0.02] border border-border-subtle">
                <label className="flex items-center gap-2.5 text-xs text-slate-300">
                  <input
                    type="color"
                    value={customStops.from}
                    onChange={(e) => updateCustomGradient({ from: e.target.value })}
                    aria-label="Gradient start color"
                    className="w-9 h-9 rounded-lg bg-transparent cursor-pointer"
                  />
                  <span>Start Color</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-300">
                  <input
                    type="color"
                    value={customStops.to}
                    onChange={(e) => updateCustomGradient({ to: e.target.value })}
                    aria-label="Gradient end color"
                    className="w-9 h-9 rounded-lg bg-transparent cursor-pointer"
                  />
                  <span>End Color</span>
                </label>

                <select
                  value={GRADIENT_ANGLES.some((a) => a.value === customStops.angle) ? customStops.angle : 135}
                  onChange={(e) => updateCustomGradient({ angle: Number(e.target.value) })}
                  aria-label="Gradient angle"
                  className="col-span-2 sm:col-span-1 px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {GRADIENT_ANGLES.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-text-muted mb-2.5">Accent Color</label>
            <div className="flex flex-wrap gap-3 items-center">
              {['#2563eb', '#7c3aed', '#db2777', '#059669', '#ea580c', '#0891b2'].map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setTheme({ ...theme, bgColor: color })}
                  className={`w-10 h-10 rounded-xl transition ${
                    theme.bgColor === color
                      ? 'ring-2 ring-white ring-offset-2 ring-offset-[#111318]'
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
              <label className="block text-xs font-medium text-text-muted mb-2">Button Style</label>
              <select
                value={theme.buttonStyle}
                onChange={(e) =>
                  setTheme({ ...theme, buttonStyle: e.target.value as ButtonStyleKey })
                }
                className="w-full px-3.5 py-2.5 bg-bg-primary/70 border border-border-subtle rounded-xl text-sm text-white"
              >
                {BUTTON_STYLE_OPTIONS.map((opt) => {
                  const locked = !isProUser && isButtonStylePro(featureGates, opt.value);
                  return (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} {locked ? '(Pro)' : ''} — {opt.hint}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-text-muted mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5" />
                  Font Family
                </span>
              </label>
              <select
                value={theme.fontFamily}
                onChange={(e) => setTheme({ ...theme, fontFamily: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-bg-primary/70 border border-border-subtle rounded-xl text-sm text-white"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-medium text-text-muted">Background Effect</label>
              {!isProUser &&
                BACKGROUND_EFFECT_OPTIONS.some(
                  (fx) => fx.value !== 'none' && isBackgroundEffectPro(featureGates, fx.value)
                ) && (
                <span className="text-[10px] bg-amber-400/15 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  TRY PRO
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {BACKGROUND_EFFECT_OPTIONS.map((fx) => {
                const isSelected = theme.backgroundEffect === fx.value;
                const fxLocked = !isProUser && isBackgroundEffectPro(featureGates, fx.value);
                return (
                  <button
                    key={fx.value}
                    type="button"
                    onClick={() => setTheme({ ...theme, backgroundEffect: fx.value })}
                    className={`p-3 rounded-xl border text-left transition ${
                      isSelected
                        ? 'border-brand-accent bg-brand/20 text-white'
                        : 'border-border-subtle bg-bg-primary/50 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-semibold truncate">{fx.label}</span>
                      {fxLocked && (
                        <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[10px] text-text-muted mt-0.5 truncate">{fx.hint}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
          </>
        )}
      </div>

      {/* Right: Sticky Mobile Live Preview */}
      <div className="flex flex-col items-center gap-3 lg:sticky lg:top-6">
        {isProPreviewActive && (
          <div className="w-[300px] px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs font-medium flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              Pro Preview Mode
            </span>
            <Link href="/pricing" className="text-amber-300 hover:text-white underline underline-offset-2 shrink-0">
              Unlock
            </Link>
          </div>
        )}
        <div
          style={
            theme.bgStyle === 'image'
              ? { fontFamily: theme.fontFamily, backgroundColor: '#020617' }
              : previewBgStyle
          }
          className="relative w-[300px] rounded-[2.75rem] border-[6px] border-slate-800 shadow-2xl overflow-hidden transition-all"
        >
          {theme.bgStyle === 'image' && theme.backgroundImage && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={theme.backgroundImage}
                alt=""
                style={{
                  filter: theme.backgroundBlur > 0 ? `blur(${theme.backgroundBlur}px)` : undefined,
                }}
                className={`w-full h-full object-cover ${theme.backgroundBlur > 0 ? 'scale-105' : ''}`}
              />
              <div
                style={{ backgroundColor: `rgba(2, 6, 23, ${theme.backgroundOverlay / 100})` }}
                className="absolute inset-0"
              />
            </div>
          )}
          <ProfileEffectOverlay
            effect={theme.backgroundEffect}
            isLightBg={theme.bgStyle === 'light'}
          />
          <div className="relative z-10">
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
                    className={`p-3.5 ${previewButtonClasses} text-xs font-semibold transition-all duration-200 cursor-pointer`}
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
    </div>
  );
}
