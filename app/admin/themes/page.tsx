'use client';

import { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import axiosInstance from '@/axios/config';
import { useToastStore } from '@/store/useToastStore';
import type { ApiErrorLike } from '@/types/api-error';

interface AdminThemeRow {
  _id: string;
  name: string;
  slug: string;
  isPremium: boolean;
  isActive: boolean;
  config: {
    bgStyle?: 'light' | 'dark' | 'gradient';
    buttonStyle?: 'rounded' | 'square' | 'outline';
    bgColor?: string;
  };
}

export default function AdminThemesPage() {
  const { addToast } = useToastStore();
  const [themes, setThemes] = useState<AdminThemeRow[]>([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [bgStyle, setBgStyle] = useState<'light' | 'dark' | 'gradient'>('gradient');
  const [buttonStyle, setButtonStyle] = useState<'rounded' | 'square' | 'outline'>('rounded');
  const [isPremium, setIsPremium] = useState(false);

  const loadThemes = () => {
    axiosInstance.get('/api/admin/themes').then((res) => {
      if (res.data?.success) setThemes(res.data.data || []);
    });
  };

  useEffect(() => {
    loadThemes();
  }, []);

  const handleCreate = async () => {
    try {
      const res = await axiosInstance.post('/api/admin/themes', {
        name,
        slug,
        isPremium,
        config: { bgStyle, buttonStyle, bgColor: '#2563eb' },
      });
      if (res.data?.success) {
        addToast('Theme created', 'success');
        setName('');
        setSlug('');
        loadThemes();
      }
    } catch (err) {
      const apiErr = err as ApiErrorLike;
      addToast(apiErr.response?.data?.message || 'Failed to create theme', 'error');
    }
  };

  const handleToggle = async (t: AdminThemeRow, field: 'isActive' | 'isPremium') => {
    await axiosInstance.put(`/api/admin/themes/${t._id}`, { [field]: !t[field] });
    loadThemes();
  };

  const handleDelete = async (id: string) => {
    await axiosInstance.delete(`/api/admin/themes/${id}`);
    addToast('Theme deleted', 'success');
    loadThemes();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Theme Templates</h1>
        <p className="text-sm text-text-muted">Manage preset themes and Pro locks</p>
      </div>

      <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-5 grid sm:grid-cols-5 gap-3 items-end">
        <div>
          <label className="block text-xs text-text-muted mb-1">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ocean Blue"
            className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1">Slug</label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="ocean-blue"
            className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1">Background</label>
          <select
            value={bgStyle}
            onChange={(e) => setBgStyle(e.target.value as 'light' | 'dark' | 'gradient')}
            className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
          >
            <option value="light">light</option>
            <option value="dark">dark</option>
            <option value="gradient">gradient</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1">Buttons & Tier</label>
          <div className="flex items-center gap-2">
            <select
              value={buttonStyle}
              onChange={(e) => setButtonStyle(e.target.value as 'rounded' | 'square' | 'outline')}
              className="w-full px-2 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
            >
              <option value="rounded">rounded</option>
              <option value="square">square</option>
              <option value="outline">outline</option>
            </select>
            <label className="inline-flex items-center gap-1 text-xs text-slate-300 shrink-0">
              <input
                type="checkbox"
                checked={isPremium}
                onChange={(e) => setIsPremium(e.target.checked)}
              />
              Pro
            </label>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCreate}
          disabled={!name.trim() || !slug.trim()}
          className="px-4 py-2 bg-brand hover:bg-brand-hover disabled:opacity-50 text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      <div className="bg-surface-1/50 border border-border-subtle rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-subtle text-text-muted text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Style</th>
              <th className="px-4 py-3">Tier</th>
              <th className="px-4 py-3">Active</th>
              <th className="px-4 py-3 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {themes.map((t) => (
              <tr key={t._id} className="hover:bg-white/5">
                <td className="px-4 py-3 font-medium text-white">{t.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-text-muted">{t.slug}</td>
                <td className="px-4 py-3 text-xs text-slate-300">
                  {t.config?.bgStyle} / {t.config?.buttonStyle}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleToggle(t, 'isPremium')}
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      t.isPremium ? 'bg-amber-400/20 text-amber-300' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {t.isPremium ? 'Pro' : 'Free'}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleToggle(t, 'isActive')}
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      t.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-text-muted'
                    }`}
                  >
                    {t.isActive ? 'Active' : 'Hidden'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(t._id)}
                    className="p-1.5 text-text-muted hover:text-red-400 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
