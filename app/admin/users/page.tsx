'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, Search } from 'lucide-react';
import axiosInstance from '@/axios/config';
import { PLAN_KEYS, USER_ROLES, USER_STATUSES } from '@/constants/enums';

interface AdminUserRow {
  _id: string;
  username: string;
  email: string;
  name?: string;
  role: string;
  status: string;
  plan: string;
  emailVerified: boolean;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [plan, setPlan] = useState('');
  const [status, setStatus] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/api/admin/users', {
        params: {
          page,
          limit: 20,
          ...(q ? { q } : {}),
          ...(plan ? { plan } : {}),
          ...(status ? { status } : {}),
          ...(role ? { role } : {}),
        },
      });
      if (res.data?.success) {
        setUsers(res.data.data);
        setTotalPages(res.data.meta?.totalPages || 1);
      }
    } finally {
      setLoading(false);
    }
  }, [page, q, plan, status, role]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="text-sm text-text-muted">Search, filter, moderate, and manage plans</p>
        </div>
        <button
          type="button"
          onClick={() => {
            window.location.href = '/api/admin/users/export';
          }}
          className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-border-subtle rounded-xl text-sm font-medium inline-flex items-center gap-2 transition"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search username or email..."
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
            <option key={p} value={p} className="bg-slate-900">{p}</option>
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
      </div>

      {/* Table */}
      <div className="bg-surface-1/50 border border-border-subtle rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-subtle text-text-muted text-xs uppercase">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Verified</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-text-muted">Loading users...</td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-text-muted">No users found.</td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u._id} className="hover:bg-white/5">
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">@{u.username}</div>
                    <div className="text-xs text-text-muted">{u.email}</div>
                  </td>
                  <td className="px-4 py-3 uppercase text-xs font-semibold text-blue-300">{u.plan}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        u.status === 'active'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-red-500/15 text-red-300'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-300">{u.role}</td>
                  <td className="px-4 py-3 text-xs">{u.emailVerified ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/users/${u._id}`}
                      className="text-xs px-3 py-1.5 rounded-lg bg-brand/20 text-blue-300 hover:bg-brand/30 transition"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1.5 rounded-lg bg-white/5 text-sm disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-text-muted">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1.5 rounded-lg bg-white/5 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
