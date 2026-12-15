'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import {
  ArrowUpRight,
  BarChart3,
  Check,
  Copy,
  Crown,
  Eye,
  Link2,
  MousePointerClick,
  Palette,
  Plus,
  Settings,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import axiosInstance from '@/axios/config';
import { DashboardSkeleton } from '@/components/ui/Skeleton';
import { LIVE_URL } from '@/constants/constant';
import { formatDateDDMMYYYY } from '@/lib/date';
import { useAuthStore } from '@/store/useAuthStore';
import { useToastStore } from '@/store/useToastStore';
import type { ApiErrorLike } from '@/types/api-error';

interface ActivityItem {
  id: string;
  type: 'view' | 'click';
  title: string;
  meta?: string;
  countryName?: string;
  device?: string;
  browser?: string;
  os?: string;
  referrer?: string;
  createdAt: string;
}

interface TopLink {
  linkId: string;
  title: string;
  clicks: number;
}

interface SeriesPoint {
  date: string;
  views: number;
  clicks: number;
}

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function DashboardPage() {
  const [copied, setCopied] = useState(false);
  const [startingTrial, setStartingTrial] = useState(false);
  const [trialModalOpen, setTrialModalOpen] = useState(false);
  const [analytics, setAnalytics] = useState({ views: 0, clicks: 0, uniqueVisitors: 0, ctr: 0 });
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [topLinks, setTopLinks] = useState<TopLink[]>([]);
  const [series, setSeries] = useState<SeriesPoint[]>([]);
  const [proTrialDays, setProTrialDays] = useState<number>(14);
  const [loading, setLoading] = useState(true);

  const { user, setUser } = useAuthStore();
  const { addToast } = useToastStore();
  const username = user?.username || 'user';
  const isPremium = user?.isPremium || false;
  const linkCount = user?.usage?.links ?? 0;
  const maxLinks = user?.limits?.maxLinks ?? 2;

  const publicUrl = `${typeof window !== 'undefined' ? window.location.origin : LIVE_URL}/${username}`;

  useEffect(() => {
    Promise.all([
      axiosInstance.get('/api/analytics/overview?range=7d'),
      axiosInstance.get('/api/analytics/activity'),
      axiosInstance.get('/api/analytics/links?range=7d'),
      axiosInstance.get('/api/analytics/timeseries?range=7d'),
      axiosInstance.get('/api/public/plans'),
    ])
      .then(([ovRes, actRes, linksRes, tsRes, plansRes]) => {
        if (ovRes.data?.success && ovRes.data.data) {
          setAnalytics({
            views: ovRes.data.data.views ?? 0,
            clicks: ovRes.data.data.clicks ?? 0,
            uniqueVisitors: ovRes.data.data.uniqueVisitors ?? 0,
            ctr: ovRes.data.data.ctr ?? 0,
          });
        }
        if (actRes.data?.success) setActivity(actRes.data.data || []);
        if (linksRes.data?.success) setTopLinks(linksRes.data.data || []);
        if (tsRes.data?.success) setSeries(tsRes.data.data?.series || []);
        if (plansRes.data?.success && Array.isArray(plansRes.data.data?.plans)) {
          const pro = plansRes.data.data.plans.find((p: { key: string; trialDays?: number }) => p.key === 'pro');
          if (typeof pro?.trialDays === 'number') {
            setProTrialDays(pro.trialDays);
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  const copyProfileUrl = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStartTrial = async () => {
    setStartingTrial(true);
    try {
      const res = await axiosInstance.post('/api/billing/start-trial');
      const data = res.data;
      if (data?.success && data.data?.user) {
        setUser(data.data.user);
        addToast(data.message || 'Pro free trial activated!', 'success');
      } else {
        addToast(data?.message || 'Could not start free trial', 'error');
      }
    } catch (err) {
      const apiErr = err as ApiErrorLike;
      addToast(apiErr.response?.data?.message || 'Failed to start free trial', 'error');
    } finally {
      setTrialModalOpen(false);
      setStartingTrial(false);
    }
  };

  const maxTopClicks = Math.max(1, ...topLinks.map((l) => l.clicks));

  return (
    <div className="space-y-6">
      {/* Obsidian Creator Studio Header */}
      <div className="relative overflow-hidden rounded-3xl border border-border-subtle bg-surface-1 p-5 sm:p-6 shadow-xl">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 80% at 95% 0%, rgba(37, 99, 235, 0.12), transparent 70%)',
          }}
        />

        <div className="relative space-y-4">
          {/* Top Row: Avatar + Identity + Quick Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-lg font-bold text-white shadow-lg relative overflow-hidden shrink-0 border-2 border-border-subtle">
                {user?.avatar ? (
                  <Image src={user.avatar} alt={username} fill className="object-cover" />
                ) : (
                  username.slice(0, 2).toUpperCase()
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  <h2 className="text-xl sm:text-2xl font-bold text-white truncate max-w-full tracking-tight">
                    @{username}
                  </h2>
                  <span className="text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/25 font-semibold shrink-0">
                    {user?.plan || 'free'}
                  </span>
                </div>
                <p className="text-xs text-text-muted mt-1 truncate">
                  Manage your bio links, theme, and real-time analytics
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2.5 shrink-0">
              <Link
                href="/dashboard/profile"
                className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-border-subtle text-xs font-semibold text-zinc-200 inline-flex items-center justify-center gap-1.5 transition"
              >
                <User className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </Link>
              <Link
                href={`/${username}`}
                target="_blank"
                className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 shadow-lg shadow-blue-900/25 transition"
              >
                <span>Open Page</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Bottom Bar: Live URL Copy + Performance Pill */}
          <div className="pt-4 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0 bg-bg-primary border border-border-subtle rounded-xl px-3 py-2 flex-1 sm:max-w-md">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span className="text-xs text-zinc-300 font-mono truncate flex-1">{publicUrl}</span>
              <button
                type="button"
                onClick={copyProfileUrl}
                className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[11px] font-semibold text-white inline-flex items-center gap-1.5 transition shrink-0"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-text-muted shrink-0">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium">
                {analytics.ctr}% CTR (7d)
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white/[0.04] text-zinc-300 border border-white/[0.07]">
                {maxLinks === -1 ? `${linkCount} Links` : `${linkCount}/${maxLinks} Links`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bento KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-surface-1 border border-border-subtle rounded-2xl p-3.5 sm:p-5 flex items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-text-muted font-medium truncate">Profile Views (7d)</p>
            <p className="text-xl sm:text-3xl font-bold text-white mt-1 truncate">{analytics.views}</p>
          </div>
          <div className="p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-blue-500/10 text-brand-accent shrink-0">
            <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-2xl p-3.5 sm:p-5 flex items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-text-muted font-medium truncate">Link Clicks (7d)</p>
            <p className="text-xl sm:text-3xl font-bold text-white mt-1 truncate">{analytics.clicks}</p>
          </div>
          <div className="p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-purple-500/10 text-purple-400 shrink-0">
            <MousePointerClick className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-2xl p-3.5 sm:p-5 flex items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-text-muted font-medium truncate">Unique Visitors (7d)</p>
            <p className="text-xl sm:text-3xl font-bold text-white mt-1 truncate">{analytics.uniqueVisitors}</p>
          </div>
          <div className="p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-orange-500/10 text-orange-400 shrink-0">
            <Users className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-2xl p-3.5 sm:p-5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs text-text-muted font-medium truncate">Links Used</p>
              <p className="text-xl sm:text-3xl font-bold text-white mt-1 truncate">
                {maxLinks === -1 ? linkCount : `${linkCount} / ${maxLinks}`}
              </p>
            </div>
            <div className="p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-emerald-500/10 text-emerald-400 shrink-0">
              <Link2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          {maxLinks !== -1 && (
            <div className="mt-3 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-400 rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.round((linkCount / Math.max(maxLinks, 1)) * 100))}%` }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Bento Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
        {/* Left: Mini Chart + Last 5 Days Activity */}
        <div className="min-w-0 space-y-6">
          <div className="bg-surface-1 border border-border-subtle rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-white">7-Day Traffic</h3>
                <p className="text-xs text-text-muted">Views & clicks trend</p>
              </div>
              <Link
                href="/dashboard/analytics"
                className="text-xs text-brand-accent hover:text-blue-300 inline-flex items-center gap-1"
              >
                Full analytics <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series}>
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickFormatter={(v) => formatDateDDMMYYYY(String(v))} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111318',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '0.75rem',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Area type="monotone" dataKey="views" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                  <Area type="monotone" dataKey="clicks" stroke="#a855f7" fill="#a855f7" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-surface-1 border border-border-subtle rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-semibold text-white">Recent Activity</h3>
                <p className="text-xs text-text-muted">Latest 5 events</p>
              </div>
              <Link
                href="/dashboard/activity"
                className="text-xs font-medium text-brand-accent hover:text-blue-300 inline-flex items-center gap-1 transition"
              >
                <span>View more</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {activity.length === 0 ? (
              <p className="text-sm text-text-muted py-4">
                No activity in the last 5 days. Share your public URL to start tracking views and clicks.
              </p>
            ) : (
              <div className="space-y-2.5">
                {activity.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 p-3 bg-bg-primary rounded-xl border border-border-subtle"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`p-2 rounded-lg shrink-0 ${
                          item.type === 'click'
                            ? 'bg-purple-500/10 text-purple-400'
                            : 'bg-blue-500/10 text-brand-accent'
                        }`}
                      >
                        {item.type === 'click' ? (
                          <MousePointerClick className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{item.title}</p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          {item.countryName && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-border-subtle">
                              {item.countryName}
                            </span>
                          )}
                          {(item.browser || item.device) && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-border-subtle">
                              {[item.browser, item.os].filter(Boolean).join(' · ') || item.device}
                            </span>
                          )}
                          {item.referrer && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20 truncate max-w-[180px]">
                              {item.referrer === 'Direct' ? 'Direct' : `via ${item.referrer}`}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-slate-500 shrink-0">
                      {formatRelativeTime(item.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Studio Actions + Top Links + Plan */}
        <div className="min-w-0 space-y-6">
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/dashboard/links"
              className="p-4 rounded-2xl bg-surface-1 hover:bg-white/[0.04] border border-border-subtle hover:border-white/15 transition space-y-2"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-brand-accent flex items-center justify-center">
                <Plus className="w-4 h-4" />
              </div>
              <p className="text-sm font-semibold text-white">Add Link</p>
              <p className="text-xs text-text-muted">Links &amp; scheduling</p>
            </Link>

            <Link
              href="/dashboard/profile"
              className="p-4 rounded-2xl bg-surface-1 hover:bg-white/[0.04] border border-border-subtle hover:border-white/15 transition space-y-2"
            >
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <p className="text-sm font-semibold text-white">Profile Studio</p>
              <p className="text-xs text-text-muted">Bio, media &amp; SEO</p>
            </Link>

            <Link
              href="/dashboard/theme"
              className="p-4 rounded-2xl bg-surface-1 hover:bg-white/[0.04] border border-border-subtle hover:border-white/15 transition space-y-2"
            >
              <div className="w-9 h-9 rounded-xl bg-pink-500/10 text-pink-400 flex items-center justify-center">
                <Palette className="w-4 h-4" />
              </div>
              <p className="text-sm font-semibold text-white">Appearance</p>
              <p className="text-xs text-text-muted">Themes &amp; fonts</p>
            </Link>

            <Link
              href="/dashboard/analytics"
              className="p-4 rounded-2xl bg-surface-1 hover:bg-white/[0.04] border border-border-subtle hover:border-white/15 transition space-y-2"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <BarChart3 className="w-4 h-4" />
              </div>
              <p className="text-sm font-semibold text-white">Analytics</p>
              <p className="text-xs text-text-muted">Referrers &amp; export</p>
            </Link>
          </div>

          <div className="bg-surface-1 border border-border-subtle rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-white">Top Links (7d)</h3>
            {topLinks.length === 0 ? (
              <p className="text-xs text-text-muted">No link clicks recorded in the last 7 days.</p>
            ) : (
              <div className="space-y-3">
                {topLinks.slice(0, 4).map((l) => (
                  <div key={l.linkId} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200 truncate">{l.title}</span>
                      <span className="text-brand-accent font-semibold shrink-0">{l.clicks}</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-linear-to-r from-blue-500 to-purple-500 rounded-full"
                        style={{ width: `${Math.round((l.clicks / maxTopClicks) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {!isPremium ? (
            <div className="bg-linear-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/20 rounded-2xl p-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                <span className="text-xs font-semibold text-blue-200">PRO TRIAL</span>
              </div>
              <h3 className="text-lg font-bold text-white">Unlock Unlimited Links &amp; Pro Themes</h3>
              {!user?.trialEndsAt ? (
                <button
                  type="button"
                  onClick={() => setTrialModalOpen(true)}
                  disabled={startingTrial || proTrialDays <= 0}
                  className="w-full py-2.5 bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-sm font-semibold rounded-xl transition disabled:opacity-50"
                >
                  {proTrialDays > 0 ? `Start ${proTrialDays}-Day Free Trial` : 'Trial Unavailable'}
                </button>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-300">
                    Free trial already used. Choose a paid plan to unlock Pro features.
                  </p>
                  <Link
                    href="/pricing"
                    className="block w-full py-2.5 text-center bg-white/10 hover:bg-white/15 text-white text-sm font-semibold rounded-xl transition"
                  >
                    View Paid Plans
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-surface-1 border border-border-subtle rounded-2xl p-6 flex items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 uppercase">
                  <Crown className="w-3.5 h-3.5" />
                  <span>{user?.plan} Plan</span>
                </div>
                <p className="text-xs text-text-muted mt-1">
                  {user?.planExpiresAt
                    ? `Active until ${formatDateDDMMYYYY(user.planExpiresAt)}`
                    : 'All premium tools unlocked'}
                </p>
              </div>
              <Link
                href="/dashboard/settings"
                className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-border-subtle text-xs font-medium text-slate-200 hover:text-white transition inline-flex items-center gap-1.5"
                title="Manage or Cancel Plan"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Manage</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Free Trial Confirmation Modal */}
      {trialModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !startingTrial && setTrialModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-surface-1 border border-border-subtle p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center">
                  <Crown className="w-5 h-5 text-brand-accent" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Start {proTrialDays}-Day Pro Trial?
                  </h3>
                  <p className="text-xs text-text-muted">One-time free trial, no card required</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTrialModalOpen(false)}
                disabled={startingTrial}
                className="p-1.5 rounded-lg text-text-muted hover:text-white hover:bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ul className="space-y-2 text-sm text-zinc-300 bg-bg-primary border border-border-subtle rounded-xl p-4">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Unlimited links &amp; scheduled publishing</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Custom gradients, Pro themes &amp; remove branding</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>90-day analytics &amp; CSV export</span>
              </li>
            </ul>

            <p className="text-xs text-amber-300/90 leading-relaxed">
              You can deactivate your trial anytime from Settings. Once deactivated or expired, the
              free trial cannot be claimed again.
            </p>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setTrialModalOpen(false)}
                disabled={startingTrial}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm text-slate-200 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStartTrial}
                disabled={startingTrial}
                className="px-5 py-2 rounded-xl bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-sm font-semibold text-white transition disabled:opacity-50"
              >
                {startingTrial ? 'Activating...' : 'Confirm & Activate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
