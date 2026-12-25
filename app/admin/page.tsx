'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Users,
  UserPlus,
  CreditCard,
  Eye,
  Link2,
  Flag,
  LifeBuoy,
  Globe,
  Activity,
  BadgeCheck,
  Clock,
  Loader2,
  Mail,
  Send,
  Sparkles,
  Trophy,
} from 'lucide-react';
import axiosInstance from '@/axios/config';
import { AdminOverviewSkeleton } from '@/components/ui/Skeleton';
import { extractApiErrorMessage } from '@/lib/api-error';
import { formatDateDDMMYYYY, formatDateTimeDDMMYYYY } from '@/lib/date';
import { useToastStore } from '@/store/useToastStore';

interface AdminStats {
  totalUsers: number;
  verifiedUsers: number;
  newUsers7d: number;
  newUsers30d: number;
  activePaidUsers: number;
  trialUsers: number;
  lifetimeProUsers: number;
  planBreakdown: { free: number; pro: number; business: number };
  activationFunnel?: Array<{ stage: string; users: number }>;
  linkTypeBreakdown?: Array<{ type: string; label: string; count: number }>;
  authSplit?: Array<{ method: string; count: number }>;
  buttonStylePopularity?: Array<{ style: string; count: number }>;
  backgroundEffectPopularity?: Array<{ effect: string; count: number }>;
  inactive14dCount?: number;
  leaderboardRange?: '7d' | '30d';
  topCreators?: Array<{
    userId: string;
    username: string;
    name?: string;
    plan: string;
    verifiedBadge?: boolean;
    views: number;
    clicks: number;
    ctr: number;
  }>;
  systemHealth?: {
    dbConnected: boolean;
    dbLatencyMs: number;
    smtpConfigured: boolean;
    cronStatuses: Record<
      'trials' | 'weekly-digest' | 'analytics',
      { lastRunAt: string; status: string } | null
    >;
  };
  suspendedUsers: number;
  totalLinks: number;
  flaggedLinks: number;
  openReports: number;
  openTickets: number;
  totalViews: number;
  totalClicks: number;
  topCountries: Array<{ country: string; views: number }>;
  estimatedMrrCents: number;
}

interface SignupPoint {
  date: string;
  count: number;
}

interface TrafficPoint {
  date: string;
  views: number;
  clicks: number;
}

export default function AdminHomePage() {
  const { addToast } = useToastStore();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [signups, setSignups] = useState<SignupPoint[]>([]);
  const [traffic, setTraffic] = useState<TrafficPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [leaderboardRange, setLeaderboardRange] = useState<'7d' | '30d'>('30d');
  const [themeMetricTab, setThemeMetricTab] = useState<'buttons' | 'effects'>('buttons');
  const [testingSmtp, setTestingSmtp] = useState(false);

  useEffect(() => {
    Promise.all([
      axiosInstance.get(`/api/admin/stats?range=${leaderboardRange}`),
      axiosInstance.get('/api/admin/stats/timeseries?days=30'),
    ])
      .then(([statsRes, tsRes]) => {
        if (statsRes.data?.success) setStats(statsRes.data.data);
        if (tsRes.data?.success) {
          setSignups(tsRes.data.data.signups || []);
          setTraffic(tsRes.data.data.traffic || []);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [leaderboardRange]);

  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    try {
      const res = await axiosInstance.post('/api/admin/system/test-smtp');
      addToast(res.data?.message || 'Test email sent!', 'success');
    } catch (err) {
      addToast(extractApiErrorMessage(err, 'SMTP test failed'), 'error');
    } finally {
      setTestingSmtp(false);
    }
  };

  if (loading) {
    return <AdminOverviewSkeleton />;
  }

  const totalViews = stats?.totalViews ?? 0;
  const totalClicks = stats?.totalClicks ?? 0;
  const platformCtr = totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(1) : '0.0';

  const planChartData = [
    { name: 'Free', users: stats?.planBreakdown.free ?? 0 },
    { name: 'Pro Trial', users: stats?.trialUsers ?? 0 },
    { name: 'Pro Lifetime', users: stats?.lifetimeProUsers ?? 0 },
  ];

  const maxCountryViews = Math.max(1, ...(stats?.topCountries || []).map((c) => c.views));
  const funnelData = stats?.activationFunnel ?? [];
  const totalSignupsForFunnel = Math.max(1, funnelData[0]?.users ?? 0);
  const linkTypeData = (stats?.linkTypeBreakdown ?? []).filter((item) => item.count > 0);
  const totalTypedLinks = Math.max(
    1,
    linkTypeData.reduce((sum, item) => sum + item.count, 0)
  );
  const LINK_TYPE_COLORS = [
    '#3b82f6',
    '#10b981',
    '#8b5cf6',
    '#f59e0b',
    '#ec4899',
    '#06b6d4',
    '#f97316',
    '#6366f1',
    '#64748b',
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Overview</h1>
        <p className="text-sm text-text-muted mt-1">
          Platform KPIs, traffic trends, user distribution, and moderation status
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-surface-1 border border-border-subtle rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-text-muted">Total Users</span>
            <Users className="w-5 h-5 text-brand-accent" />
          </div>
          <p className="text-3xl font-bold text-white">{stats?.totalUsers ?? 0}</p>
          <p className="text-xs text-slate-500 mt-1">
            {stats?.verifiedUsers ?? 0} verified · {stats?.suspendedUsers ?? 0} suspended
          </p>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-text-muted">New Users (30d)</span>
            <UserPlus className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats?.newUsers30d ?? 0}</p>
          <p className="text-xs text-slate-500 mt-1">{stats?.newUsers7d ?? 0} in the last 7 days</p>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-text-muted">Pro Users</span>
            <CreditCard className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats?.planBreakdown.pro ?? 0}</p>
          <p className="text-xs text-slate-500 mt-1">
            Lifetime: {stats?.lifetimeProUsers ?? 0} · On Trial: {stats?.trialUsers ?? 0}
          </p>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-text-muted">Platform Views &amp; Clicks</span>
            <Eye className="w-5 h-5 text-cyan-400" />
          </div>
          <p className="text-3xl font-bold text-white">{totalViews.toLocaleString()}</p>
          <p className="text-xs text-slate-500 mt-1">
            {totalClicks.toLocaleString()} clicks · {platformCtr}% avg CTR
          </p>
        </div>

        <Link
          href="/admin/links"
          className="bg-surface-1 hover:bg-white/[0.04] border border-border-subtle rounded-xl p-5 transition"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-text-muted">Total Links</span>
            <Link2 className="w-5 h-5 text-indigo-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats?.totalLinks ?? 0}</p>
          <p className="text-xs text-slate-500 mt-1">{stats?.flaggedLinks ?? 0} flagged</p>
        </Link>

        <div className="grid grid-cols-2 gap-4">
          <Link
            href="/admin/tickets"
            className="bg-surface-1 hover:bg-white/[0.04] border border-border-subtle rounded-xl p-5 transition"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-text-muted">Tickets</span>
              <LifeBuoy className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-bold text-white">{stats?.openTickets ?? 0}</p>
            <p className="text-[11px] text-slate-500 mt-1">Open</p>
          </Link>

          <Link
            href="/admin/reports"
            className="bg-surface-1 hover:bg-white/[0.04] border border-border-subtle rounded-xl p-5 transition"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-text-muted">Reports</span>
              <Flag className="w-4 h-4 text-red-400" />
            </div>
            <p className="text-2xl font-bold text-white">{stats?.openReports ?? 0}</p>
            <p className="text-[11px] text-slate-500 mt-1">To review</p>
          </Link>
        </div>
      </div>

      {/* Primary Graphs: Signups + Platform Traffic */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-surface-1 border border-border-subtle rounded-xl p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-semibold text-white">Signups (Last 30 Days)</h2>
            <span className="text-xs text-text-muted">
              {signups.reduce((sum, p) => sum + p.count, 0)} total
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={signups}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey="date"
                  stroke="#71717a"
                  fontSize={11}
                  tickFormatter={(v) => formatDateDDMMYYYY(String(v))}
                />
                <YAxis stroke="#71717a" fontSize={11} allowDecimals={false} />
                <Tooltip
                  labelFormatter={(label) => formatDateDDMMYYYY(String(label))}
                  contentStyle={{
                    backgroundColor: '#111318',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Signups"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.22}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-xl p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-semibold text-white">Platform Traffic (Last 30 Days)</h2>
            <span className="text-xs text-text-muted">Views &amp; Clicks</span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={traffic}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey="date"
                  stroke="#71717a"
                  fontSize={11}
                  tickFormatter={(v) => formatDateDDMMYYYY(String(v))}
                />
                <YAxis stroke="#71717a" fontSize={11} allowDecimals={false} />
                <Tooltip
                  labelFormatter={(label) => formatDateDDMMYYYY(String(label))}
                  contentStyle={{
                    backgroundColor: '#111318',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="views"
                  name="Views"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.2}
                />
                <Area
                  type="monotone"
                  dataKey="clicks"
                  name="Clicks"
                  stroke="#a855f7"
                  fill="#a855f7"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Secondary Row: Plan Distribution BarChart + Top Countries */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-surface-1 border border-border-subtle rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">User Plan Distribution</h2>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={planChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" stroke="#71717a" fontSize={12} />
                <YAxis stroke="#71717a" fontSize={11} allowDecimals={false} />
                <Tooltip
                  cursor={false}
                  contentStyle={{
                    backgroundColor: '#111318',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="users" name="Users" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-5 h-5 text-brand-accent" />
            <h2 className="text-lg font-semibold text-white">Top Visitor Countries (30d)</h2>
          </div>
          {!stats?.topCountries?.length ? (
            <p className="text-sm text-text-muted py-8 text-center">
              No country view data recorded in the last 30 days.
            </p>
          ) : (
            <div className="space-y-3.5">
              {stats.topCountries.map((row) => (
                <div key={row.country} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-200 font-medium">{row.country}</span>
                    <span className="text-brand-accent font-semibold">{row.views} views</span>
                  </div>
                  <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${Math.max(6, Math.round((row.views / maxCountryViews) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Activation Funnel + Link Types Breakdown */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-surface-1 border border-border-subtle rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-white">User Activation Funnel</h2>
              <p className="text-xs text-text-muted">
                Conversion from signup to links, public page, and Pro
              </p>
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={funnelData}
                layout="vertical"
                margin={{ top: 4, right: 18, left: 12, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
                <XAxis type="number" stroke="#71717a" fontSize={11} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="stage"
                  stroke="#94a3b8"
                  fontSize={12}
                  width={102}
                />
                <Tooltip
                  cursor={false}
                  contentStyle={{
                    backgroundColor: '#111318',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="users" name="Users" fill="#3b82f6" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {funnelData.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-border-subtle">
              {funnelData.map((step) => {
                const pct = Math.round((step.users / totalSignupsForFunnel) * 100);
                return (
                  <span
                    key={step.stage}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 border border-border-subtle text-slate-300"
                  >
                    {step.stage}: <strong className="text-white">{pct}%</strong>
                  </span>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-white">Platform Link Types</h2>
              <p className="text-xs text-text-muted">
                Adoption across standard links and rich interactive cards
              </p>
            </div>
            <span className="text-xs text-text-muted">{stats?.totalLinks ?? 0} total</span>
          </div>

          {linkTypeData.length === 0 ? (
            <p className="text-sm text-text-muted py-12 text-center">No links created yet.</p>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="h-52 w-52 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={linkTypeData}
                      dataKey="count"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={78}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {linkTypeData.map((entry, idx) => (
                        <Cell
                          key={entry.type}
                          fill={LINK_TYPE_COLORS[idx % LINK_TYPE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111318',
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderRadius: '0.75rem',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex-1 w-full space-y-2.5">
                {linkTypeData.map((entry, idx) => {
                  const pct = Math.round((entry.count / totalTypedLinks) * 100);
                  const color = LINK_TYPE_COLORS[idx % LINK_TYPE_COLORS.length];
                  return (
                    <div key={entry.type} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: color }}
                        />
                        <span className="text-slate-200 font-medium truncate">{entry.label}</span>
                      </div>
                      <span className="text-text-muted shrink-0">
                        <strong className="text-white">{entry.count}</strong> ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Auth Method Split + Theme & Effect Popularity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-surface-1 border border-border-subtle rounded-xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Auth Method Split</h2>
            <p className="text-xs text-text-muted">Google OAuth vs Email / Password signups</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="h-48 w-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.authSplit ?? []}
                    dataKey="count"
                    nameKey="method"
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={74}
                    paddingAngle={4}
                    stroke="none"
                  >
                    <Cell fill="#3b82f6" />
                    <Cell fill="#10b981" />
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111318',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '0.75rem',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex-1 w-full space-y-3">
              {(stats?.authSplit ?? []).map((row, idx) => {
                const totalAuth = Math.max(1, stats?.totalUsers ?? 0);
                const pct = Math.round((row.count / totalAuth) * 100);
                return (
                  <div key={row.method} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 text-slate-200 font-medium">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: idx === 0 ? '#3b82f6' : '#10b981' }}
                        />
                        {row.method}
                      </span>
                      <span className="text-white font-semibold">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(4, pct)}%`,
                          backgroundColor: idx === 0 ? '#3b82f6' : '#10b981',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-accent" />
                Theme & Effect Popularity
              </h2>
              <p className="text-xs text-text-muted">Most used creator styles across profiles</p>
            </div>
            <div className="inline-flex rounded-lg bg-bg-primary p-1 border border-border-subtle text-xs">
              <button
                type="button"
                onClick={() => setThemeMetricTab('buttons')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  themeMetricTab === 'buttons'
                    ? 'bg-brand text-white'
                    : 'text-text-muted hover:text-white'
                }`}
              >
                Buttons
              </button>
              <button
                type="button"
                onClick={() => setThemeMetricTab('effects')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  themeMetricTab === 'effects'
                    ? 'bg-brand text-white'
                    : 'text-text-muted hover:text-white'
                }`}
              >
                Effects
              </button>
            </div>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={
                  themeMetricTab === 'buttons'
                    ? (stats?.buttonStylePopularity ?? []).map((b) => ({ name: b.style, users: b.count }))
                    : (stats?.backgroundEffectPopularity ?? []).map((e) => ({ name: e.effect, users: e.count }))
                }
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} allowDecimals={false} />
                <Tooltip
                  cursor={false}
                  contentStyle={{
                    backgroundColor: '#111318',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="users"
                  name="Profiles"
                  fill={themeMetricTab === 'buttons' ? '#8b5cf6' : '#ec4899'}
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Creators Leaderboard */}
      <div className="bg-surface-1 border border-border-subtle rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              Top Creators Leaderboard
            </h2>
            <p className="text-xs text-text-muted">
              Top 10 creators ranked by profile views & link clicks
            </p>
          </div>
          <div className="inline-flex rounded-lg bg-bg-primary p-1 border border-border-subtle text-xs">
            <button
              type="button"
              onClick={() => setLeaderboardRange('7d')}
              className={`px-3 py-1 rounded-md font-medium transition ${
                leaderboardRange === '7d'
                  ? 'bg-brand text-white'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              7 Days
            </button>
            <button
              type="button"
              onClick={() => setLeaderboardRange('30d')}
              className={`px-3 py-1 rounded-md font-medium transition ${
                leaderboardRange === '30d'
                  ? 'bg-brand text-white'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              30 Days
            </button>
          </div>
        </div>

        {!stats?.topCreators?.length ? (
          <p className="text-sm text-text-muted py-6 text-center">
            No creator traffic recorded in the last {leaderboardRange}.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-subtle text-text-muted text-xs uppercase">
                <tr>
                  <th className="py-2.5 pr-4">#</th>
                  <th className="py-2.5 pr-4">Creator</th>
                  <th className="py-2.5 pr-4">Plan</th>
                  <th className="py-2.5 pr-4 text-right">Views</th>
                  <th className="py-2.5 pr-4 text-right">Clicks</th>
                  <th className="py-2.5 text-right">CTR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {stats.topCreators.map((c, idx) => (
                  <tr key={c.userId} className="hover:bg-white/5 transition-colors">
                    <td className="py-2.5 pr-4 text-xs font-bold text-text-muted">{idx + 1}</td>
                    <td className="py-2.5 pr-4">
                      <Link
                        href={`/admin/users/${c.userId}`}
                        className="inline-flex items-center gap-1.5 font-medium text-white hover:text-brand-accent transition"
                      >
                        <span>@{c.username}</span>
                        {c.verifiedBadge && <BadgeCheck className="w-4 h-4 text-blue-400" />}
                      </Link>
                      {c.name && <div className="text-xs text-text-muted">{c.name}</div>}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className="text-[11px] uppercase px-2 py-0.5 rounded-full bg-white/5 border border-border-subtle text-slate-300 font-semibold">
                        {c.plan}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-right font-semibold text-slate-200">{c.views}</td>
                    <td className="py-2.5 pr-4 text-right font-semibold text-emerald-300">{c.clicks}</td>
                    <td className="py-2.5 text-right text-brand-accent font-semibold">{c.ctr}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* System Health + Inactive Users Quick Action */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-surface-1 border border-border-subtle rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-400" />
                System Health & Cron Status
              </h2>
              <p className="text-xs text-text-muted">Live database latency, SMTP & scheduled jobs</p>
            </div>
            <button
              type="button"
              disabled={testingSmtp || !stats?.systemHealth?.smtpConfigured}
              onClick={handleTestSmtp}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-border-subtle text-xs font-medium text-white inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              {testingSmtp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              Test SMTP Email
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-bg-primary/60 border border-border-subtle">
              <span className="text-text-muted">MongoDB</span>
              <div className="mt-1 flex items-center justify-between">
                <span className="font-semibold text-emerald-300">
                  {stats?.systemHealth?.dbConnected ? 'Connected' : 'Disconnected'}
                </span>
                <span className="text-slate-300 font-mono">
                  {stats?.systemHealth?.dbLatencyMs ?? 0} ms
                </span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-bg-primary/60 border border-border-subtle">
              <span className="text-text-muted">SMTP Mailer</span>
              <div className="mt-1 font-semibold">
                {stats?.systemHealth?.smtpConfigured ? (
                  <span className="text-emerald-300">Configured</span>
                ) : (
                  <span className="text-amber-300">Missing Env</span>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {(['trials', 'weekly-digest', 'analytics'] as const).map((job) => {
              const rec = stats?.systemHealth?.cronStatuses?.[job];
              return (
                <div
                  key={job}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 last:border-0"
                >
                  <span className="font-mono text-slate-200">/api/cron/{job}</span>
                  <span className="text-text-muted inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {rec?.lastRunAt ? formatDateTimeDDMMYYYY(rec.lastRunAt) : 'Not run yet'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Mail className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold text-white">Re-engage Inactive Users</h2>
            <p className="text-sm text-text-muted">
              <strong className="text-white">{stats?.inactive14dCount ?? 0}</strong> active{' '}
              {(stats?.inactive14dCount ?? 0) === 1 ? 'user has' : 'users have'} not logged in for
              14+ days. Send a personalized &ldquo;Welcome Back&rdquo; email with one click.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/admin/emails?preset=welcome_back"
              className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-text-on-brand text-sm font-semibold inline-flex items-center gap-2 transition"
            >
              <Mail className="w-4 h-4" />
              Send Welcome Back Email
            </Link>
            <Link
              href="/admin/users"
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-border-subtle text-sm font-medium text-white transition"
            >
              View Users
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
