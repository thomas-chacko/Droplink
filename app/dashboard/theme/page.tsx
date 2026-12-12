'use client';

import { useEffect, useState } from 'react';
import { Loader2, Lock } from 'lucide-react';
import axiosInstance from '@/axios/config';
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
};

interface ThemeTemplate {
  _id: string;
  name: string;
  slug: string;
  isPremium: boolean;
  locked: boolean;
  config: Partial<ThemeState>;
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
    fontFamily: 'Inter',
  });
  const [saving, setSaving] = useState(false);
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const username = user?.username || 'user';
  const bio = 'Designer & Creator | Sharing my journey';

  useEffect(() => {
    userServices
      .getMe()
      .then((res) => {
        if (res.success && res.data?.theme) {
          setTheme({
            bgColor: res.data.theme.bgColor || '#2563eb',
            textColor: res.data.theme.textColor || '#ffffff',
            bgStyle: res.data.theme.bgStyle || 'gradient',
            buttonStyle: res.data.theme.buttonStyle || 'rounded',
            fontFamily: res.data.theme.fontFamily || 'Inter',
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
      const res = await userServices.updateTheme(theme);
      if (res.success) {
        addToast('Theme saved successfully', 'success');
      }
    } catch {
      addToast('Failed to save theme', 'error');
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

  const sampleLinks = [
    { id: '1', title: 'Portfolio' },
    { id: '2', title: 'Instagram' },
    { id: '3', title: 'YouTube' },
  ];

  const buttonRadius = theme.buttonStyle === 'square' ? 'rounded-md' : 'rounded-xl';

  return (
    <div className="space-y-8">
      {/* Template Gallery */}
      {templates.length > 0 && (
        <div className="bg-[#1E293B]/50 border border-white/5 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">Theme Templates</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {templates.map((tpl) => (
              <button
                key={tpl._id}
                type="button"
                onClick={() => handleApplyTemplate(tpl)}
                disabled={applyingId === tpl._id}
                className="group relative rounded-xl p-3 bg-[#0B1120]/70 border border-white/10 hover:border-blue-400 text-left transition"
              >
                <div
                  className={`h-14 rounded-lg mb-2 flex items-center justify-center ${
                    tpl.config.bgStyle === 'light'
                      ? 'bg-slate-100'
                      : tpl.config.bgStyle === 'dark'
                        ? 'bg-slate-900'
                        : 'bg-linear-to-r from-blue-500 to-purple-600'
                  }`}
                >
                  {tpl.locked && <Lock className="w-4 h-4 text-amber-400" />}
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-medium text-white truncate">{tpl.name}</span>
                  {tpl.isPremium && (
                    <span className="text-[9px] bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded-full font-bold">
                      PRO
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Theme Settings */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-lg p-6 md:p-8 border border-white/20">
          <h2 className="text-xl font-bold text-white mb-6">Customize Theme</h2>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-white mb-3">Accent Color</label>
              <div className="flex flex-wrap gap-3 items-center">
                {[
                  { color: '#2563eb', name: 'Blue' },
                  { color: '#7c3aed', name: 'Purple' },
                  { color: '#db2777', name: 'Pink' },
                  { color: '#059669', name: 'Green' },
                  { color: '#ea580c', name: 'Orange' },
                  { color: '#0891b2', name: 'Cyan' },
                ].map(({ color, name }) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setTheme({ ...theme, bgColor: color })}
                    className={`w-10 h-10 rounded-xl transition ${
                      theme.bgColor === color ? 'ring-4 ring-offset-2 ring-white/50 ring-offset-transparent' : ''
                    }`}
                    style={{ backgroundColor: color }}
                    title={name}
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

            <div>
              <label className="block text-sm font-medium text-white mb-3">Background Style</label>
              <div className="space-y-2">
                {[
                  { value: 'light' as const, label: 'Light', desc: 'Clean white background' },
                  { value: 'dark' as const, label: 'Dark', desc: 'Sleek dark background' },
                  { value: 'gradient' as const, label: 'Gradient', desc: 'Colorful gradient background' },
                ].map((style) => (
                  <button
                    key={style.value}
                    type="button"
                    onClick={() => setTheme({ ...theme, bgStyle: style.value })}
                    className={`w-full px-4 py-3 border rounded-xl text-left transition ${
                      theme.bgStyle === style.value
                        ? 'border-blue-400 bg-white/20 text-white'
                        : 'border-white/20 hover:border-white/40 text-blue-200'
                    }`}
                  >
                    <p className="font-medium">{style.label}</p>
                    <p className="text-sm opacity-75">{style.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white mb-2">Button Style</label>
                <select
                  value={theme.buttonStyle}
                  onChange={(e) =>
                    setTheme({ ...theme, buttonStyle: e.target.value as ThemeState['buttonStyle'] })
                  }
                  className="w-full px-3 py-2.5 bg-slate-900/70 border border-white/20 rounded-xl text-sm text-white"
                >
                  <option value="rounded">Rounded</option>
                  <option value="square">Square</option>
                  <option value="outline">Outline</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">Font Family</label>
                <select
                  value={theme.fontFamily}
                  onChange={(e) => setTheme({ ...theme, fontFamily: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-900/70 border border-white/20 rounded-xl text-sm text-white"
                >
                  <option value="Inter">Inter</option>
                  <option value="Poppins">Poppins</option>
                  <option value="Space Grotesk">Space Grotesk</option>
                  <option value="Georgia">Georgia</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-white/20">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-3 bg-white text-blue-900 rounded-xl hover:bg-blue-50 transition font-bold inline-flex items-center gap-2 disabled:opacity-50"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Theme
              </button>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-lg p-6 md:p-8 border border-white/20 lg:sticky lg:top-24">
          <h2 className="text-xl font-bold text-white mb-6">Live Preview</h2>

          <div
            style={{ fontFamily: theme.fontFamily }}
            className={`rounded-3xl p-8 min-h-[400px] ${
              theme.bgStyle === 'light'
                ? 'bg-gray-100'
                : theme.bgStyle === 'dark'
                  ? 'bg-gray-900'
                  : 'bg-linear-to-r from-blue-500 to-purple-600'
            }`}
          >
            <div className="flex flex-col items-center mb-6">
              <div className="w-20 h-20 bg-linear-to-r from-blue-500 to-purple-600 rounded-full mb-3"></div>
              <h3
                className={`text-xl font-bold ${
                  theme.bgStyle === 'dark' || theme.bgStyle === 'gradient' ? 'text-white' : 'text-gray-900'
                }`}
              >
                @{username}
              </h3>
              <p
                className={`text-center text-sm mt-1 ${
                  theme.bgStyle === 'dark' || theme.bgStyle === 'gradient' ? 'text-gray-300' : 'text-gray-600'
                }`}
              >
                {bio}
              </p>
            </div>

            <div className="space-y-3">
              {sampleLinks.map((link) => (
                <div
                  key={link.id}
                  className={`p-4 ${buttonRadius} text-center font-medium transition cursor-pointer ${
                    theme.buttonStyle === 'outline'
                      ? theme.bgStyle === 'light'
                        ? 'border-2 border-gray-900 text-gray-900'
                        : 'border-2 border-white text-white'
                      : theme.bgStyle === 'gradient'
                        ? 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/30'
                        : theme.bgStyle === 'dark'
                          ? 'bg-gray-800 text-white hover:bg-gray-700'
                          : 'bg-white text-gray-900 hover:bg-gray-50 shadow-sm'
                  }`}
                >
                  {link.title}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
