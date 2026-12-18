'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, BadgeCheck, ExternalLink } from 'lucide-react';
import axiosInstance from '@/axios/config';
import { PLAN_KEYS, USER_ROLES, type PlanKey, type UserRole } from '@/constants/enums';
import { formatDateDDMMYYYY } from '@/lib/date';
import { useAuthStore } from '@/store/useAuthStore';
import { useToastStore } from '@/store/useToastStore';
import { extractApiErrorMessage } from '@/lib/api-error';

interface UserDetail {
  _id: string;
  username: string;
  email: string;
  name?: string;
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

export default function AdminUserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params?.id as string;
  const { user: currentUser, setUser: setAuthUser } = useAuthStore();
  const { addToast } = useToastStore();

  const [detail, setDetail] = useState<UserDetail | null>(null);
  const [linksCount, setLinksCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [grantPlan, setGrantPlan] = useState<PlanKey>('pro');
  const [durationDays, setDurationDays] = useState('30');
  const [maxLinksOverride, setMaxLinksOverride] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(`/api/admin/users/${userId}`);
      if (res.data?.success) {
        const u = res.data.data.user as UserDetail;
        setDetail(u);
        setGrantPlan(u.plan);
        setSelectedRole(u.role);
        setMaxLinksOverride(
          u.limitOverrides?.maxLinks !== undefined ? String(u.limitOverrides.maxLinks) : ''
        );
        setLinksCount(res.data.data.links?.length ?? 0);
      }
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const runAction = async (fn: () => Promise<void>, successMsg: string) => {
    try {
      await fn();
      addToast(successMsg, 'success');
      await loadDetail();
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
              Links: {linksCount}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
              Email: {detail.emailVerified ? 'Verified' : 'Unverified'}
            </span>
            {typeof detail.loginCount === 'number' && (
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
                Logins: {detail.loginCount}
              </span>
            )}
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
