'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BadgeCheck,
  BarChart3,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Link2,
  MousePointerClick,
  Smartphone,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import axiosInstance from '@/axios/config';
import { PLAN_KEYS, USER_ROLES, type PlanKey, type UserRole } from '@/constants/enums';
import { formatDateDDMMYYYY, formatDateTimeDDMMYYYY } from '@/lib/date';
import { useAuthStore } from '@/store/useAuthStore';
import { useToastStore } from '@/store/useToastStore';
import { extractApiErrorMessage } from '@/lib/api-error';

interface UserDetail {
  _id: string;
  username: string;
  email: string;
  name?: string;
  googleId?: string;
  settings?: { isPublic?: boolean };
  role: UserRole;
  status: string;
  plan: PlanKey;
  planExpiresAt?: string | null;
  emailVerified: boolean;
  verifiedBadge?: boolean;
  loginCount?: number;
  lastLoginAt?: string | null;
  limitOverrides?: { maxLinks?: number };
  createdAt: string;
}

interface UserLinkRow {
  _id: string;
  title: string;
  type: string;
  url?: string;
  isActive: boolean;
  clickCount: number;
}

interface UserTrafficPoint {
  date: string;
  views: number;
  clicks: number;
}

interface UserDetailStats {
  totalLinks: number;
  activeLinks: number;
  totalClicks: number;
  views14d: number;
  clicks14d: number;
}

interface ReferrerRow {
  source: string;
  count: number;
}

interface DeviceRow {
  device: string;
  count: number;
}

interface UserAuditRow {
  _id: string;
  action: string;
  actorRole?: string;
  reason?: string;
  createdAt: string;
}

export default function AdminUserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params?.id as string;
  const { user: currentUser, setUser: setAuthUser } = useAuthStore();
  const { addToast } = useToastStore();

  const [detail, setDetail] = useState<UserDetail | null>(null);
  const [links, setLinks] = useState<UserLinkRow[]>([]);
  const [timeseries, setTimeseries] = useState<UserTrafficPoint[]>([]);
  const [referrers, setReferrers] = useState<ReferrerRow[]>([]);
  const [devices, setDevices] = useState<DeviceRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<UserAuditRow[]>([]);
  const [stats, setStats] = useState<UserDetailStats>({
    totalLinks: 0,
    activeLinks: 0,
    totalClicks: 0,
    views14d: 0,
    clicks14d: 0,
  });
  const [loading, setLoading] = useState(true);

  const [grantPlan, setGrantPlan] = useState<PlanKey>('pro');
  const [durationDays, setDurationDays] = useState('');
  const [maxLinksOverride, setMaxLinksOverride] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');

  const applyPayload = useCallback(
    (payload: {
      user: UserDetail;
      links?: UserLinkRow[];
      timeseries?: UserTrafficPoint[];
      referrers?: ReferrerRow[];
      devices?: DeviceRow[];
      auditLogs?: UserAuditRow[];
      stats?: UserDetailStats;
    }) => {
      const u = payload.user;
      setDetail(u);
      setGrantPlan(u.plan);
      setSelectedRole(u.role);
      setMaxLinksOverride(
        u.limitOverrides?.maxLinks !== undefined ? String(u.limitOverrides.maxLinks) : ''
      );
      setLinks(payload.links ?? []);
      setTimeseries(payload.timeseries ?? []);
      setReferrers(payload.referrers ?? []);
      setDevices(payload.devices ?? []);
      setAuditLogs(payload.auditLogs ?? []);
      if (payload.stats) {
        setStats(payload.stats);
      }
    },
    []
  );

  const reloadDetail = useCallback(async () => {
    const res = await axiosInstance.get(`/api/admin/users/${userId}`);
    if (res.data?.success && res.data.data?.user) {
      applyPayload(res.data.data);
    }
  }, [userId, applyPayload]);

  useEffect(() => {
    let active = true;
    const fetchInitial = async () => {
      try {
        const res = await axiosInstance.get(`/api/admin/users/${userId}`);
        if (active && res.data?.success && res.data.data?.user) {
          applyPayload(res.data.data);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchInitial();
    return () => {
      active = false;
    };
  }, [userId, applyPayload]);

  const runAction = async (fn: () => Promise<void>, successMsg: string) => {
    try {
      await fn();
      addToast(successMsg, 'success');
      await reloadDetail();
    } catch (err) {
      addToast(extractApiErrorMessage(err, 'Action failed'), 'error');
    }
  };

  if (loading) return <div className="text-text-muted">Loading user details...</div>;
  if (!detail) return <div className="text-red-400">User not found.</div>;

  return (
    <div className="space-y-6">
      <Link href="/admin/users" className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-white">
        <ArrowLeft className="w-4 h-4" />
        Back to users
      </Link>

      <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold text-white">@{detail.username}</h1>
            {detail.verifiedBadge && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-medium">
                <BadgeCheck className="w-3.5 h-3.5 text-blue-400" />
                Verified
              </span>
            )}
            <Link
              href={`/${detail.username}`}
              target="_blank"
              className="text-xs text-brand-accent hover:underline inline-flex items-center gap-1"
            >
              View Profile
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
          <p className="text-sm text-text-muted">{detail.email}</p>
          <div className="flex flex-wrap gap-2 mt-3 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 uppercase font-semibold">
              Plan: {detail.plan}{detail.plan !== 'free' ? (detail.planExpiresAt ? ` (Exp ${formatDateDDMMYYYY(detail.planExpiresAt)})` : ' · Lifetime') : ''}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
              Status: {detail.status}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
              Role: {detail.role}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
              Links: {stats.totalLinks} ({stats.activeLinks} active)
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
              Auth: {detail.googleId ? 'Google' : 'Email'}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
              Profile: {detail.settings?.isPublic === false ? 'Private' : 'Public'}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
              Email: {detail.emailVerified ? 'Verified' : 'Unverified'}
            </span>
            {typeof detail.loginCount === 'number' && (
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
                Logins: {detail.loginCount}
              </span>
            )}
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
              Joined: {formatDateTimeDDMMYYYY(detail.createdAt)}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
              Last Active: {detail.lastLoginAt ? formatDateTimeDDMMYYYY(detail.lastLoginAt) : 'Never'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              runAction(
                () =>
                  axiosInstance.post(`/api/admin/users/${userId}/verify-badge`, {
                    verified: !detail.verifiedBadge,
                  }),
                detail.verifiedBadge ? 'Verified badge removed' : 'Verified badge granted'
              )
            }
            className={`px-3 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition ${
              detail.verifiedBadge
                ? 'bg-blue-500/20 text-blue-300 border border-blue-400/30 hover:bg-blue-500/30'
                : 'bg-white/5 text-slate-200 hover:bg-white/10 border border-border-subtle'
            }`}
          >
            <BadgeCheck className="w-3.5 h-3.5" />
            {detail.verifiedBadge ? 'Revoke Verified Tick' : 'Issue Verified Tick'}
          </button>
          {detail.status === 'active' ? (
            <>
              <button
                type="button"
                onClick={() => runAction(() => axiosInstance.post(`/api/admin/users/${userId}/suspend`), 'User suspended')}
                className="px-3 py-2 rounded-lg bg-amber-600/20 text-amber-300 hover:bg-amber-600/30 text-xs font-medium"
              >
                Suspend
              </button>
              <button
                type="button"
                onClick={() => runAction(() => axiosInstance.post(`/api/admin/users/${userId}/ban`), 'User banned')}
                className="px-3 py-2 rounded-lg bg-red-600/20 text-red-300 hover:bg-red-600/30 text-xs font-medium"
              >
                Ban
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => runAction(() => axiosInstance.post(`/api/admin/users/${userId}/unsuspend`), 'User reactivated')}
              className="px-3 py-2 rounded-lg bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 text-xs font-medium"
            >
              Unsuspend
            </button>
          )}
          <Link
            href={`/admin/emails?to=${encodeURIComponent(`@${detail.username}`)}`}
            className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5"
          >
            Send Email
          </Link>
          <button
            type="button"
            onClick={() =>
              runAction(
                () => axiosInstance.post(`/api/admin/users/${userId}/reset-password`),
                'Password reset email sent'
              )
            }
            className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-medium"
          >
            Send Reset Email
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-text-muted">Total Links</p>
            <p className="text-2xl font-bold text-white mt-0.5">{stats.totalLinks}</p>
            <p className="text-[11px] text-text-muted">{stats.activeLinks} active</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Link2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-text-muted">Lifetime Clicks</p>
            <p className="text-2xl font-bold text-white mt-0.5">{stats.totalClicks}</p>
            <p className="text-[11px] text-text-muted">All links combined</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <MousePointerClick className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-text-muted">Profile Views (14d)</p>
            <p className="text-2xl font-bold text-white mt-0.5">{stats.views14d}</p>
            <p className="text-[11px] text-text-muted">Last 14 days</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Eye className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-text-muted">Link Clicks (14d)</p>
            <p className="text-2xl font-bold text-white mt-0.5">{stats.clicks14d}</p>
            <p className="text-[11px] text-text-muted">
              CTR {stats.views14d > 0 ? ((stats.clicks14d / stats.views14d) * 100).toFixed(1) : '0.0'}%
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <BarChart3 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 14-Day Traffic Graph */}
      <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">14-Day Traffic</h2>
            <p className="text-xs text-text-muted">Daily profile views vs. link clicks</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              Views ({stats.views14d})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              Clicks ({stats.clicks14d})
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeseries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="adminUserViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="adminUserClicks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#232938" />
              <XAxis
                dataKey="date"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(val: string) => formatDateDDMMYYYY(val).slice(0, 5)}
              />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#121620',
                  borderColor: '#232938',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#f1f5f9',
                }}
                labelFormatter={(label) => formatDateDDMMYYYY(String(label))}
              />
              <Area
                type="monotone"
                dataKey="views"
                name="Views"
                stroke="#3b82f6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#adminUserViews)"
              />
              <Area
                type="monotone"
                dataKey="clicks"
                name="Clicks"
                stroke="#34d399"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#adminUserClicks)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Referrers & Devices (30d) */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-brand-accent" />
            <h2 className="text-lg font-semibold text-white">Top Referrers (30d)</h2>
          </div>
          {referrers.length === 0 ? (
            <p className="text-sm text-text-muted">No referrer data recorded in the last 30 days.</p>
          ) : (
            <div className="space-y-3">
              {referrers.map((r) => {
                const maxRef = Math.max(1, referrers[0]?.count ?? 1);
                return (
                  <div key={r.source} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200 font-medium">{r.source}</span>
                      <span className="text-brand-accent font-semibold">{r.count}</span>
                    </div>
                    <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${Math.max(8, Math.round((r.count / maxRef) * 100))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-brand-accent" />
            <h2 className="text-lg font-semibold text-white">Device Breakdown (30d)</h2>
          </div>
          {devices.length === 0 ? (
            <p className="text-sm text-text-muted">No device data recorded in the last 30 days.</p>
          ) : (
            <div className="space-y-3">
              {devices.map((d) => {
                const totalDev = Math.max(
                  1,
                  devices.reduce((sum, item) => sum + item.count, 0)
                );
                const pct = Math.round((d.count / totalDev) * 100);
                return (
                  <div key={d.device} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200 font-medium capitalize">{d.device}</span>
                      <span className="text-emerald-300 font-semibold">
                        {d.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${Math.max(6, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* User Links Breakdown */}
      <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">User Links ({links.length})</h2>
        </div>
        {links.length === 0 ? (
          <p className="text-sm text-text-muted">This user has not created any links yet.</p>
        ) : (
          <div className="divide-y divide-white/5">
            {links.map((l) => (
              <div key={l._id} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-white/5 border border-border-subtle text-slate-300">
                      {l.type}
                    </span>
                    <span className="font-medium text-white truncate">{l.title}</span>
                    {!l.isActive && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-text-muted">
                        Hidden
                      </span>
                    )}
                  </div>
                  {l.url && (
                    <p className="text-xs text-text-muted truncate mt-0.5 max-w-xl">{l.url}</p>
                  )}
                </div>
                <span className="text-xs font-semibold text-slate-200 shrink-0">
                  {l.clickCount ?? 0} clicks
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Audit Logs */}
      <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-brand-accent" />
          <h2 className="text-lg font-semibold text-white">Recent Audit Logs</h2>
        </div>
        {auditLogs.length === 0 ? (
          <p className="text-sm text-text-muted">No moderation or admin actions recorded for this user.</p>
        ) : (
          <div className="divide-y divide-white/5">
            {auditLogs.map((log) => (
              <div key={log._id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <div>
                  <span className="font-mono text-blue-300">{log.action}</span>
                  {log.reason && <span className="text-text-muted ml-2">— {log.reason}</span>}
                </div>
                <span className="text-text-muted shrink-0">
                  {formatDateTimeDDMMYYYY(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Grant Plan */}
      <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-white">Grant / Change Plan</h2>
        <div className="grid sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs text-text-muted mb-1">Plan Tier</label>
            <select
              value={grantPlan}
              onChange={(e) => setGrantPlan(e.target.value as PlanKey)}
              className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
            >
              {PLAN_KEYS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-text-muted mb-1">Duration in Days (optional)</label>
            <input
              type="number"
              placeholder="Leave blank for no expiry"
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
              className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              runAction(
                () =>
                  axiosInstance.post(`/api/admin/users/${userId}/grant-plan`, {
                    plan: grantPlan,
                    ...(durationDays ? { durationDays: Number(durationDays) } : {}),
                  }),
                `Plan updated to ${grantPlan}`
              )
            }
            className="px-4 py-2 bg-brand hover:bg-brand-hover text-white rounded-lg text-sm font-medium"
          >
            Apply Plan
          </button>
        </div>
      </div>

      {/* Limit Overrides */}
      <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Per-User Limit Overrides</h2>
          <p className="text-xs text-text-muted mt-0.5">
            Override the user&apos;s plan link limit (enter -1 for unlimited, or leave blank to use plan default).
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs text-text-muted mb-1">Max Links Override</label>
            <input
              type="number"
              placeholder="e.g. 10 or -1"
              value={maxLinksOverride}
              onChange={(e) => setMaxLinksOverride(e.target.value)}
              className="px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white w-64"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              runAction(
                () =>
                  axiosInstance.put(`/api/admin/users/${userId}`, {
                    limitOverrides: {
                      maxLinks: maxLinksOverride === '' ? null : Number(maxLinksOverride),
                    },
                  }),
                'Limit override saved'
              )
            }
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-medium"
          >
            Save Override
          </button>
        </div>
      </div>

      {/* Superadmin Controls */}
      {currentUser?.role === 'superadmin' && (
        <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Superadmin Actions</h2>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as UserRole)}
              className="px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
            >
              {USER_ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                runAction(
                  () => axiosInstance.post(`/api/admin/users/${userId}/role`, { role: selectedRole }),
                  'Role updated'
                )
              }
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium"
            >
              Update Role
            </button>
            <button
              type="button"
              onClick={async () => {
                const res = await axiosInstance.post(`/api/admin/users/${userId}/impersonate`);
                if (res.data?.success && res.data.data?.user) {
                  setAuthUser(res.data.data.user);
                  router.push('/dashboard');
                }
              }}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-sm font-semibold"
            >
              Impersonate User
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
