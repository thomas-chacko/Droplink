'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { GRADIENT_PRESETS, resolveGradientCss } from '@/lib/theme-presets';
import { StudioWithPreviewSkeleton } from '@/components/ui/Skeleton';
import {
  Camera,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { LIVE_URL } from '@/constants/constant';
import { userServices } from '@/services/userServices';
import { useAuthStore } from '@/store/useAuthStore';
import { useToastStore } from '@/store/useToastStore';
import type { ApiErrorLike } from '@/types/api-error';

type TabKey = 'identity' | 'seo';

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const { addToast } = useToastStore();

  const [activeTab, setActiveTab] = useState<TabKey>('identity');
  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [profileTheme, setProfileTheme] = useState<{
    bgStyle: 'light' | 'dark' | 'gradient' | 'image';
    buttonStyle: 'rounded' | 'square' | 'outline';
    fontFamily: string;
    gradient: string;
    backgroundImage: string;
    backgroundOverlay: number;
    backgroundBlur: number;
  }>({
    bgStyle: 'gradient',
    buttonStyle: 'rounded',
    fontFamily: 'Inter, system-ui, sans-serif',
    gradient: '',
    backgroundImage: '',
    backgroundOverlay: 45,
    backgroundBlur: 0,
  });

  const [formData, setFormData] = useState({
    displayName: '',
    username: '',
    email: '',
    bio: '',
    location: '',
    website: '',
    avatar: '',
    coverImage: '',
    seoTitle: '',
    seoDescription: '',
  });

  useEffect(() => {
    let active = true;
    userServices
      .getMe()
      .then((response) => {
        if (!active || !response.success) return;
        const u = response.data;
        if (u.theme) {
          setProfileTheme({
            bgStyle: u.theme.bgStyle || 'gradient',
            buttonStyle: u.theme.buttonStyle || 'rounded',
            fontFamily: u.theme.fontFamily || 'Inter, system-ui, sans-serif',
            gradient: u.theme.gradient || '',
            backgroundImage: u.theme.backgroundImage || '',
            backgroundOverlay: typeof u.theme.backgroundOverlay === 'number' ? u.theme.backgroundOverlay : 45,
            backgroundBlur: typeof u.theme.backgroundBlur === 'number' ? u.theme.backgroundBlur : 0,
          });
        }
        setFormData({
          displayName: u.name || '',
          username: u.username || '',
          email: u.email || '',
          bio: u.bio || '',
          location: u.location || '',
          website: u.socialLinks?.website || '',
          avatar: u.avatar || '',
          coverImage: u.coverImage || '',
          seoTitle: u.settings?.seoTitle || '',
          seoDescription: u.settings?.seoDescription || '',
        });
      })
      .catch((err) => {
        if (!active) return;
        const apiErr = err as ApiErrorLike;
        addToast(apiErr.response?.data?.message || 'Failed to load profile', 'error');
      })
      .finally(() => {
        if (active) setFetching(false);
      });

    return () => {
      active = false;
    };
  }, [addToast]);

  const username = formData.username || user?.username || 'user';
  const publicUrl = `${typeof window !== 'undefined' ? window.location.origin : LIVE_URL}/${username}`;

  const handleImageUpload = async (file: File, type: 'avatar' | 'cover') => {
    if (!file.type.startsWith('image/')) {
      addToast('Please upload an image file', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('Image size must be 5 MB or smaller', 'error');
      return;
    }

    try {
      if (type === 'avatar') setUploadingAvatar(true);
      else setUploadingCover(true);

      const uploadPayload = new FormData();
      uploadPayload.append('file', file);
      const previousUrl = type === 'avatar' ? formData.avatar : formData.coverImage;
      if (previousUrl) uploadPayload.append('oldUrl', previousUrl);

      const response = await fetch('/api/upload', { method: 'POST', body: uploadPayload });
      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Upload failed');

      const imageUrl = data.data.secure_url as string;
      setFormData((prev) => ({
        ...prev,
        [type === 'avatar' ? 'avatar' : 'coverImage']: imageUrl,
      }));

      await userServices.updateMe(type === 'avatar' ? { avatar: imageUrl } : { coverImage: imageUrl });
      if (type === 'avatar') updateUser({ avatar: imageUrl });
      addToast(`${type === 'avatar' ? 'Avatar' : 'Cover'} updated`, 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to upload image', 'error');
    } finally {
      if (type === 'avatar') setUploadingAvatar(false);
      else setUploadingCover(false);
    }
  };

  const handleRemoveImage = async (type: 'avatar' | 'cover') => {
    try {
      setFormData((prev) => ({ ...prev, [type === 'avatar' ? 'avatar' : 'coverImage']: '' }));
      await userServices.updateMe(type === 'avatar' ? { avatar: '' } : { coverImage: '' });
      if (type === 'avatar') updateUser({ avatar: '' });
      addToast(`${type === 'avatar' ? 'Avatar' : 'Cover'} removed`, 'success');
    } catch {
      addToast('Failed to remove image', 'error');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await userServices.updateMe({
        name: formData.displayName,
        bio: formData.bio,
        location: formData.location,
        avatar: formData.avatar,
        coverImage: formData.coverImage,
        socialLinks: { website: formData.website },
        settings: {
          seoTitle: formData.seoTitle,
          seoDescription: formData.seoDescription,
        },
      });

      if (response.success) {
        updateUser({
          username: response.data.username,
          email: response.data.email,
          avatar: response.data.avatar,
          isPremium: response.data.isPremium,
        });
        addToast('Profile saved', 'success');
      }
    } catch (err) {
      const apiErr = err as ApiErrorLike;
      addToast(apiErr.response?.data?.message || 'Failed to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const copyProfileUrl = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (fetching) {
    return <StudioWithPreviewSkeleton />;
  }

  return (
    <div className="space-y-8">
      {/* Studio Hero Header */}
      <div className="relative rounded-3xl overflow-hidden border border-border-subtle bg-surface-1 shadow-xl">
        {/* Cover Banner (Dark blurred glass when no cover image is uploaded) */}
        <div className="h-32 sm:h-48 relative bg-white/[0.03] backdrop-blur-xl overflow-hidden">
          {formData.coverImage ? (
            <Image src={formData.coverImage} alt="Cover" fill className="object-cover" />
          ) : (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse 70% 100% at 50% 0%, rgba(255, 255, 255, 0.06), rgba(17, 19, 24, 0.9) 85%)',
              }}
            />
          )}
          <div className="absolute inset-0 bg-linear-to-t from-[#111318] via-transparent to-black/20" />

          {/* Cover Actions */}
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              disabled={uploadingCover}
              className="px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/50 backdrop-blur-md hover:bg-black/70 border border-white/15 text-xs font-medium text-white inline-flex items-center gap-1.5 transition"
            >
              {uploadingCover ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              {formData.coverImage ? 'Change Cover' : 'Add Cover'}
            </button>
            {formData.coverImage && (
              <button
                type="button"
                onClick={() => handleRemoveImage('cover')}
                className="p-2 rounded-xl bg-black/50 backdrop-blur-md hover:bg-red-600/80 border border-white/15 text-white transition"
                title="Remove cover"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'cover')}
            className="hidden"
          />
        </div>

        {/* Identity Bar */}
        <div className="px-4 sm:px-6 pb-5 sm:pb-6 -mt-10 sm:-mt-12 relative flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-5">
          <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4 min-w-0">
            {/* Avatar */}
            <div className="relative group shrink-0 w-fit">
              <div
                onClick={() => avatarInputRef.current?.click()}
                className="w-20 h-20 sm:w-28 sm:h-28 rounded-full border-4 border-[#111318] bg-linear-to-br from-blue-500 to-purple-600 overflow-hidden relative cursor-pointer shadow-xl flex items-center justify-center"
              >
                {formData.avatar ? (
                  <Image src={formData.avatar} alt="Avatar" fill className="object-cover" />
                ) : (
                  <span className="text-2xl sm:text-3xl font-bold text-white">
                    {(formData.displayName || username)[0].toUpperCase()}
                  </span>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                  {uploadingAvatar ? (
                    <Loader2 className="w-6 h-6 text-white animate-spin" />
                  ) : (
                    <Camera className="w-6 h-6 text-white" />
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="absolute bottom-0 right-0 p-1.5 rounded-full bg-bg-primary border border-white/15 text-zinc-200 hover:text-white shadow-lg sm:hidden"
                title="Change avatar"
              >
                {uploadingAvatar ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
              </button>
              {formData.avatar && (
                <button
                  type="button"
                  onClick={() => handleRemoveImage('avatar')}
                  className="absolute top-0 right-0 p-1.5 rounded-full bg-bg-primary border border-white/15 text-zinc-300 hover:text-red-400 shadow-lg"
                  title="Remove avatar"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'avatar')}
                className="hidden"
              />
            </div>

            <div className="pb-0.5 min-w-0 flex-1 space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-bold text-white truncate">
                {formData.displayName || `@${username}`}
              </h2>
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                {formData.displayName && (
                  <span className="text-xs text-text-muted shrink-0">@{username}</span>
                )}
                <button
                  type="button"
                  onClick={copyProfileUrl}
                  className="inline-flex items-center gap-1.5 text-xs text-blue-300 hover:text-blue-200 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full transition max-w-full min-w-0"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400 shrink-0" /> : <Copy className="w-3 h-3 shrink-0" />}
                  <span className="truncate">{copied ? 'Copied URL!' : publicUrl}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 w-full md:w-auto shrink-0">
            <Link
              href={`/${username}`}
              target="_blank"
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-border-subtle text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open Page
            </Link>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-50 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 shadow-lg shadow-blue-900/30 transition"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left: Tabbed Editor */}
        <div className="xl:col-span-8 space-y-6">
          {/* Segmented Tabs */}
          <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto p-1 rounded-2xl bg-surface-1/60 border border-border-subtle">
            <button
              type="button"
              onClick={() => setActiveTab('identity')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition ${
                activeTab === 'identity'
                  ? 'bg-brand text-white shadow'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Identity & Bio
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('seo')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition ${
                activeTab === 'seo'
                  ? 'bg-brand text-white shadow'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              SEO & Sharing
            </button>
          </div>

          {activeTab === 'identity' ? (
            <div className="bg-surface-1/40 border border-border-subtle rounded-2xl p-6 space-y-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-text-muted mb-1.5">Display Name</label>
                  <input
                    type="text"
                    value={formData.displayName}
                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                    placeholder="Alex Morgan"
                    className="w-full px-4 py-2.5 bg-bg-primary/70 border border-border-subtle rounded-xl text-sm text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-muted mb-1.5">Location</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="San Francisco, CA"
                      className="w-full pl-10 pr-4 py-2.5 bg-bg-primary/70 border border-border-subtle rounded-xl text-sm text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-text-muted mb-1.5">Website</label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={formData.website}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                      placeholder="https://yourwebsite.com"
                      className="w-full pl-10 pr-4 py-2.5 bg-bg-primary/70 border border-border-subtle rounded-xl text-sm text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <div className="flex justify-between mb-1.5">
                    <label className="text-xs font-medium text-text-muted">Bio</label>
                    <span className="text-xs text-slate-500">{formData.bio.length}/300</span>
                  </div>
                  <textarea
                    rows={4}
                    maxLength={300}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="Creator, designer, and builder..."
                    className="w-full px-4 py-3 bg-bg-primary/70 border border-border-subtle rounded-xl text-sm text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-surface-1/40 border border-border-subtle rounded-2xl p-6 space-y-5">
              <div>
                <div className="flex justify-between mb-1.5">
                  <label className="text-xs font-medium text-text-muted">SEO Title</label>
                  <span className="text-xs text-slate-500">{formData.seoTitle.length}/70</span>
                </div>
                <input
                  type="text"
                  maxLength={70}
                  value={formData.seoTitle}
                  onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                  placeholder={`${formData.displayName || `@${username}`} | Droplink`}
                  className="w-full px-4 py-2.5 bg-bg-primary/70 border border-border-subtle rounded-xl text-sm text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <label className="text-xs font-medium text-text-muted">SEO Description</label>
                  <span className="text-xs text-slate-500">{formData.seoDescription.length}/160</span>
                </div>
                <textarea
                  rows={3}
                  maxLength={160}
                  value={formData.seoDescription}
                  onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                  placeholder="Short summary shown when your profile is shared on Google, X, or WhatsApp."
                  className="w-full px-4 py-3 bg-bg-primary/70 border border-border-subtle rounded-xl text-sm text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Google Search Preview */}
              <div className="p-4 rounded-xl bg-bg-primary/80 border border-border-subtle space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold mb-2">
                  Search Preview
                </p>
                <p className="text-xs text-emerald-400 truncate">{publicUrl}</p>
                <p className="text-sm font-semibold text-brand-accent truncate">
                  {formData.seoTitle || `${formData.displayName || `@${username}`} | Droplink`}
                </p>
                <p className="text-xs text-text-muted line-clamp-2">
                  {formData.seoDescription || formData.bio || `Check out @${username}'s links on Droplink.`}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Phone Mockup Live Preview */}
        <div className="xl:col-span-4 flex justify-center xl:sticky xl:top-6">
          <div
            style={{
              fontFamily: profileTheme.fontFamily,
              ...(profileTheme.bgStyle === 'gradient'
                ? { background: resolveGradientCss(profileTheme.gradient, GRADIENT_PRESETS[0].value) }
                : profileTheme.bgStyle === 'dark' || profileTheme.bgStyle === 'image'
                  ? { backgroundColor: '#020617' }
                  : { backgroundColor: '#f1f5f9' }),
            }}
            className="relative w-[300px] rounded-[2.75rem] border-[6px] border-slate-800 shadow-2xl overflow-hidden transition-all"
          >
            {profileTheme.bgStyle === 'image' && profileTheme.backgroundImage && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profileTheme.backgroundImage}
                  alt=""
                  style={{
                    filter: profileTheme.backgroundBlur > 0 ? `blur(${profileTheme.backgroundBlur}px)` : undefined,
                  }}
                  className={`w-full h-full object-cover ${profileTheme.backgroundBlur > 0 ? 'scale-105' : ''}`}
                />
                <div
                  style={{ backgroundColor: `rgba(2, 6, 23, ${profileTheme.backgroundOverlay / 100})` }}
                  className="absolute inset-0"
                />
              </div>
            )}
            <div className="relative z-10">
            {/* Dynamic Island */}
            <div className="pt-3 pb-2 flex justify-center">
              <div className="w-20 h-5 bg-black rounded-full" />
            </div>

            <div className="px-5 pb-8 pt-4 text-center space-y-4 min-h-[460px] flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-20 h-20 rounded-full mx-auto bg-linear-to-br from-blue-500 to-purple-600 border-2 border-white/30 overflow-hidden relative flex items-center justify-center shadow-lg">
                  {formData.avatar ? (
                    <Image src={formData.avatar} alt="Phone preview" fill className="object-cover" />
                  ) : (
                    <span className="text-2xl font-bold text-white">
                      {(formData.displayName || username)[0].toUpperCase()}
                    </span>
                  )}
                </div>

                <div>
                  <p
                    className={`text-base font-bold ${
                      profileTheme.bgStyle === 'light' ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {formData.displayName || `@${username}`}
                  </p>
                  <p
                    className={`text-xs ${
                      profileTheme.bgStyle === 'light' ? 'text-slate-600' : 'text-blue-200'
                    }`}
                  >
                    @{username}
                  </p>
                </div>

                {formData.bio && (
                  <p
                    className={`text-xs leading-relaxed line-clamp-3 ${
                      profileTheme.bgStyle === 'light' ? 'text-slate-600' : 'text-blue-100/90'
                    }`}
                  >
                    {formData.bio}
                  </p>
                )}

                {formData.location && (
                  <p
                    className={`text-[11px] inline-flex items-center gap-1 ${
                      profileTheme.bgStyle === 'light' ? 'text-slate-500' : 'text-blue-200'
                    }`}
                  >
                    <MapPin className="w-3 h-3" />
                    {formData.location}
                  </p>
                )}

                <div className="pt-3 space-y-2.5">
                  {formData.website && (
                    <div
                      className={`py-2.5 px-4 ${
                        profileTheme.buttonStyle === 'square' ? 'rounded-md' : 'rounded-xl'
                      } text-xs font-semibold truncate ${
                        profileTheme.buttonStyle === 'outline'
                          ? profileTheme.bgStyle === 'light'
                            ? 'border-2 border-slate-900 text-slate-900'
                            : 'border-2 border-white text-white'
                          : profileTheme.bgStyle === 'gradient' || profileTheme.bgStyle === 'image'
                            ? 'bg-white/20 backdrop-blur-sm text-white'
                            : profileTheme.bgStyle === 'dark'
                              ? 'bg-slate-900 text-white border border-border-subtle'
                              : 'bg-white text-slate-900 shadow-sm'
                      }`}
                    >
                      Website
                    </div>
                  )}
                  <div
                    className={`py-2.5 px-4 ${
                      profileTheme.buttonStyle === 'square' ? 'rounded-md' : 'rounded-xl'
                    } text-xs font-medium ${
                      profileTheme.buttonStyle === 'outline'
                        ? profileTheme.bgStyle === 'light'
                          ? 'border-2 border-slate-900/60 text-slate-700'
                          : 'border-2 border-white/60 text-white/80'
                        : profileTheme.bgStyle === 'gradient' || profileTheme.bgStyle === 'image'
                          ? 'bg-white/15 backdrop-blur-sm text-white/85'
                          : profileTheme.bgStyle === 'dark'
                            ? 'bg-slate-900/80 text-white/80 border border-border-subtle'
                            : 'bg-white text-slate-700 shadow-sm'
                    }`}
                  >
                    Your Links Appear Here
                  </div>
                </div>
              </div>

              <div
                className={`pt-4 text-[10px] inline-flex items-center justify-center gap-1 ${
                  profileTheme.bgStyle === 'light' ? 'text-slate-500' : 'text-white/70'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>Droplink Preview</span>
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
