'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  Crown,
  Download,
  ExternalLink,
  Loader2,
  Search,
  ShieldAlert,
  Users as UsersIcon,
  X,
} from 'lucide-react';
import axiosInstance from '@/axios/config';
import { PLAN_KEYS, USER_ROLES, USER_STATUSES } from '@/constants/enums';
import { extractApiErrorMessage } from '@/lib/api-error';
import { formatDateDDMMYYYY } from '@/lib/date';
import { useToastStore } from '@/store/useToastStore';

interface AdminUserRow {
  _id: string;
  username: string;
  email: string;
  name?: string;
  avatar?: string;
  role: string;
  status: string;
  plan: string;
  planExpiresAt?: string | null;
  emailVerified: boolean;
  verifiedBadge?: boolean;
  linkCount?: number;
  loginCount?: number;
  lastLoginAt?: string | null;
  createdAt: string;
}

interface UsersSummary {
  totalUsers: number;
  proUsers: number;
  verifiedBadges: number;
  suspendedUsers: number;
}

export default function AdminUsersPage() {
  const { addToast } = useToastStore();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [summary, setSummary] = useState<UsersSummary>({
    totalUsers: 0,
    proUsers: 0,
    verifiedBadges: 0,
    suspendedUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [togglingBadgeId, setTogglingBadgeId] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [plan, setPlan] = useState('');
  const [status, setStatus] = useState('');
  const [role, setRole] = useState('');
  const [badge, setBadge] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalFiltered, setTotalFiltered] = useState(0);

  useEffect(() => {
    let active = true;
    const fetchUsers = async () => {
      try {
        const res = await axiosInstance.get('/api/admin/users', {
          params: {
            page,
            limit: 20,
            ...(q ? { q } : {}),
            ...(plan ? { plan } : {}),
            ...(status ? { status } : {}),
            ...(role ? { role } : {}),
            ...(badge ? { badge } : {}),
          },
        });
        if (active && res.data?.success) {
          setUsers(res.data.data);
          setTotalPages(res.data.meta?.totalPages || 1);
          setTotalFiltered(res.data.meta?.total || 0);
          if (res.data.meta?.summary) {
            setSummary(res.data.meta.summary);
          }
        }
      } catch (err) {
        if (active) {
          addToast(extractApiErrorMessage(err, 'Failed to load users'), 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchUsers();
    return () => {
      active = false;
    };
  }, [page, q, plan, status, role, badge, addToast]);

  const handleToggleVerifiedBadge = async (userRow: AdminUserRow) => {
    const nextVerified = !userRow.verifiedBadge;
    setTogglingBadgeId(userRow._id);
    try {
      const res = await axiosInstance.post(`/api/admin/users/${userRow._id}/verify-badge`, {
        verified: nextVerified,
      });
      if (res.data?.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userRow._id ? { ...u, verifiedBadge: nextVerified } : u))
        );
        setSummary((prev) => ({
          ...prev,
          verifiedBadges: Math.max(0, prev.verifiedBadges + (nextVerified ? 1 : -1)),
        }));
        addToast(
          nextVerified
            ? `Verified tick granted to @${userRow.username}`
            : `Verified tick removed from @${userRow.username}`,
          'success'
        );
      }
    } catch (err) {
      addToast(extractApiErrorMessage(err, 'Failed to update verified badge'), 'error');
    } finally {
      setTogglingBadgeId(null);
    }
  };

  const hasFilters = Boolean(q || plan || status || role || badge);
  const clearFilters = () => {
    setQ('');
    setPlan('');
    setStatus('');
    setRole('');
    setBadge('');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Users & Verification</h1>
          <p className="text-sm text-text-muted">
            Search creators, inspect activity, manage plans, and issue verified badges
          </p>
        </div>
        <a
          href="/api/admin/users/export"
          download
          className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-border-subtle rounded-xl text-sm font-medium inline-flex items-center gap-2 transition self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </a>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-surface-1/60 border border-border-subtle rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-text-muted">Total Users</p>
            <p className="text-2xl font-bold text-white mt-0.5">{summary.totalUsers}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <UsersIcon className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-surface-1/60 border border-border-subtle rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-text-muted">Pro / Paid</p>
            <p className="text-2xl font-bold text-white mt-0.5">{summary.proUsers}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Crown className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-surface-1/60 border border-border-subtle rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-text-muted">Verified Badges</p>
            <p className="text-2xl font-bold text-white mt-0.5">{summary.verifiedBadges}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
            <BadgeCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-surface-1/60 border border-border-subtle rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-text-muted">Suspended / Banned</p>
            <p className="text-2xl font-bold text-white mt-0.5">{summary.suspendedUsers}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search username, name, email..."
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            className="w-full pl-9 pr-3 py-2 bg-surface-1/60 border border-border-subtle rounded-xl text-sm text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          value={plan}
          onChange={(e) => {
            setPage(1);
            setPlan(e.target.value);
          }}
          className="px-3 py-2 bg-surface-1/60 border border-border-subtle rounded-xl text-sm text-white outline-none"
        >
          <option value="" className="bg-slate-900">All Plans</option>
          {PLAN_KEYS.map((p) => (
            <option key={p} value={p} className="bg-slate-900">{p.toUpperCase()}</option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="px-3 py-2 bg-surface-1/60 border border-border-subtle rounded-xl text-sm text-white outline-none"
        >
          <option value="" className="bg-slate-900">All Statuses</option>
          {USER_STATUSES.map((s) => (
            <option key={s} value={s} className="bg-slate-900">{s}</option>
          ))}
        </select>

        <select
          value={role}
          onChange={(e) => {
            setPage(1);
            setRole(e.target.value);
          }}
          className="px-3 py-2 bg-surface-1/60 border border-border-subtle rounded-xl text-sm text-white outline-none"
        >
          <option value="" className="bg-slate-900">All Roles</option>
          {USER_ROLES.map((r) => (
            <option key={r} value={r} className="bg-slate-900">{r}</option>
          ))}
        </select>

        <select
          value={badge}
          onChange={(e) => {
            setPage(1);
            setBadge(e.target.value);
          }}
          className="px-3 py-2 bg-surface-1/60 border border-border-subtle rounded-xl text-sm text-white outline-none"
        >
          <option value="" className="bg-slate-900">All Badges</option>
          <option value="verified" className="bg-slate-900">Verified Tick Only</option>
          <option value="unverified" className="bg-slate-900">No Verified Tick</option>
        </select>
      </div>

      {hasFilters && (
        <div className="flex items-center justify-between text-xs text-text-muted">
          <span>Showing {totalFiltered} matching user{totalFiltered === 1 ? '' : 's'}</span>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 text-brand-accent hover:underline"
          >
            <X className="w-3.5 h-3.5" />
            Clear filters
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-surface-1/50 border border-border-subtle rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-subtle text-text-muted text-xs uppercase">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Status & Role</th>
              <th className="px-4 py-3">Activity</th>
              <th className="px-4 py-3">Verified Tick</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-text-muted">
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-text-muted">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const isToggling = togglingBadgeId === u._id;
                const planLabel =
                  u.plan === 'free'
                    ? 'FREE'
                    : u.planExpiresAt
                      ? `${u.plan.toUpperCase()} · Trial`
                      : `${u.plan.toUpperCase()} · Lifetime`;

                return (
                  <tr key={u._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-surface-2 border border-border-subtle flex items-center justify-center text-xs font-bold text-white shrink-0 overflow-hidden">
                          {u.name?.[0]?.toUpperCase() || u.username[0]?.toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-white flex items-center gap-1.5">
                            <span className="truncate">@{u.username}</span>
                            {u.verifiedBadge && (
                              <BadgeCheck
                                className="w-4 h-4 text-blue-400 shrink-0"
                                aria-label="Verified Tick"
                              />
                            )}
                          </div>
                          <div className="text-xs text-text-muted truncate max-w-[220px]">
                            {u.email}
                            {!u.emailVerified && (
                              <span className="ml-1.5 text-amber-400">(unverified email)</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                          u.plan === 'free'
                            ? 'bg-slate-800 text-slate-300 border border-border-subtle'
                            : 'bg-blue-500/15 text-blue-300 border border-blue-400/20'
                        }`}
                      >
                        {planLabel}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            u.status === 'active'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-red-500/15 text-red-300'
                          }`}
                        >
                          {u.status}
                        </span>
                        {u.role !== 'user' && (
                          <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 font-semibold">
                            {u.role}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3 text-xs text-text-muted whitespace-nowrap">
                      <div className="text-slate-200 font-medium">
                        {u.linkCount ?? 0} links · {u.loginCount ?? 0} logins
                      </div>
                      <div>Joined {formatDateDDMMYYYY(u.createdAt)}</div>
                    </td>

                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={isToggling}
                        onClick={() => handleToggleVerifiedBadge(u)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition disabled:opacity-50 ${
                          u.verifiedBadge
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-400/30 hover:bg-blue-500/30'
                            : 'bg-white/5 text-slate-300 border border-border-subtle hover:bg-white/10'
                        }`}
                      >
                        {isToggling ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <BadgeCheck className="w-3.5 h-3.5" />
                        )}
                        {u.verifiedBadge ? 'Verified' : 'Issue Tick'}
                      </button>
                    </td>

                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/${u.username}`}
                          target="_blank"
                          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-text-muted hover:text-white transition"
                          title="View Public Profile"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          href={`/admin/users/${u._id}`}
                          className="px-3 py-1.5 rounded-lg bg-brand/15 hover:bg-brand/25 text-brand-accent text-xs font-medium transition"
                        >
                          Manage
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-text-muted">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg bg-surface-1 border border-border-subtle disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg bg-surface-1 border border-border-subtle disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
