'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Users, UserPlus, CreditCard, DollarSign, Link2, Flag } from 'lucide-react';
import axiosInstance from '@/axios/config';
import { AdminOverviewSkeleton } from '@/components/ui/Skeleton';
import { formatDateDDMMYYYY } from '@/lib/date';

interface AdminStats {
  totalUsers: number;
  newUsers7d: number;
  newUsers30d: number;
  activePaidUsers: number;
  planBreakdown: { free: number; pro: number; business: number };
  suspendedUsers: number;
  totalLinks: number;
  flaggedLinks: number;
  openReports: number;
  estimatedMrrCents: number;
}

interface SignupPoint {
  date: string;
  count: number;
}

export default function AdminHomePage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [signups, setSignups] = useState<SignupPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axiosInstance.get('/api/admin/stats'),
      axiosInstance.get('/api/admin/stats/timeseries?days=30'),
    ])
      .then(([statsRes, tsRes]) => {
        if (statsRes.data?.success) setStats(statsRes.data.data);
        if (tsRes.data?.success) setSignups(tsRes.data.data.signups || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <AdminOverviewSkeleton />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Overview</h1>
        <p className="text-sm text-slate-400 mt-1">Platform KPIs, signups, and moderation status</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-[#111318]/50 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-400">Total Users</span>
            <Users className="w-5 h-5 text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats?.totalUsers ?? 0}</p>
          <p className="text-xs text-slate-500 mt-1">{stats?.suspendedUsers ?? 0} suspended/banned</p>
        </div>

        <div className="bg-[#111318]/50 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-400">New Users (30d)</span>
            <UserPlus className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats?.newUsers30d ?? 0}</p>
          <p className="text-xs text-slate-500 mt-1">{stats?.newUsers7d ?? 0} in the last 7 days</p>
        </div>

        <div className="bg-[#111318]/50 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-400">Active Paid Plans</span>
            <CreditCard className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats?.activePaidUsers ?? 0}</p>
          <p className="text-xs text-slate-500 mt-1">
            Pro: {stats?.planBreakdown.pro ?? 0} · Business: {stats?.planBreakdown.business ?? 0}
          </p>
        </div>

        <div className="bg-[#111318]/50 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-400">Estimated MRR</span>
            <DollarSign className="w-5 h-5 text-yellow-400" />
          </div>
          <p className="text-3xl font-bold text-white">
            ${((stats?.estimatedMrrCents ?? 0) / 100).toFixed(2)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Based on USD monthly plan prices</p>
        </div>

        <Link
          href="/admin/links"
          className="bg-[#111318]/50 hover:bg-[#111318] border border-white/5 rounded-xl p-5 transition"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-400">Total Links</span>
            <Link2 className="w-5 h-5 text-cyan-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats?.totalLinks ?? 0}</p>
          <p className="text-xs text-slate-500 mt-1">{stats?.flaggedLinks ?? 0} flagged</p>
        </Link>

        <Link
          href="/admin/reports"
          className="bg-[#111318]/50 hover:bg-[#111318] border border-white/5 rounded-xl p-5 transition"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-400">Open Reports</span>
            <Flag className="w-5 h-5 text-red-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats?.openReports ?? 0}</p>
          <p className="text-xs text-slate-500 mt-1">Click to review reports</p>
        </Link>
      </div>

      {/* Signups Timeseries */}
      <div className="bg-[#111318]/50 border border-white/5 rounded-xl p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold text-white">Signups (Last 30 Days)</h2>
          <span className="text-xs text-slate-400">
            {signups.reduce((sum, p) => sum + p.count, 0)} total
          </span>
        </div>
        {signups.length === 0 ? (
          <p className="text-sm text-slate-400">No signups recorded in the last 30 days.</p>
        ) : (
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
        )}
      </div>
    </div>
  );
}
