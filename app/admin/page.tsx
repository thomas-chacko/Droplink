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
} from 'lucide-react';
import axiosInstance from '@/axios/config';
import { AdminOverviewSkeleton } from '@/components/ui/Skeleton';
import { formatDateDDMMYYYY } from '@/lib/date';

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
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [signups, setSignups] = useState<SignupPoint[]>([]);
  const [traffic, setTraffic] = useState<TrafficPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axiosInstance.get('/api/admin/stats'),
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
  }, []);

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
    </div>
  );
}
