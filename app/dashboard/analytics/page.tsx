'use client';

import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Eye, Users, MousePointerClick, Percent, Download } from 'lucide-react';
import axiosInstance from '@/axios/config';
import { formatDateDDMMYYYY } from '@/lib/date';
import { useAuthStore } from '@/store/useAuthStore';

interface Overview {
  views: number;
  uniqueVisitors: number;
  clicks: number;
  ctr: number;
  effectiveDays: number;
  maxRetentionDays: number;
  clamped: boolean;
}

interface SeriesPoint {
  date: string;
  views: number;
  clicks: number;
}

interface TopLink {
  linkId: string;
  title: string;
  clicks: number;
}

interface ReferrerRow {
  source: string;
  views: number;
}

interface CountryRow {
  country: string;
  views: number;
}

interface DeviceRow {
  name: string;
  views: number;
}

const RANGES = ['7d', '30d', '90d', '365d'] as const;

export default function AnalyticsPage() {
  const { user } = useAuthStore();
  const [range, setRange] = useState<(typeof RANGES)[number]>('7d');
  const [overview, setOverview] = useState<Overview | null>(null);
  const [series, setSeries] = useState<SeriesPoint[]>([]);
  const [topLinks, setTopLinks] = useState<TopLink[]>([]);
  const [referrers, setReferrers] = useState<ReferrerRow[]>([]);
  const [countries, setCountries] = useState<CountryRow[]>([]);
  const [devices, setDevices] = useState<DeviceRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      axiosInstance.get('/api/analytics/overview', { params: { range } }),
      axiosInstance.get('/api/analytics/timeseries', { params: { range } }),
      axiosInstance.get('/api/analytics/links', { params: { range } }),
      axiosInstance.get('/api/analytics/referrers', { params: { range } }),
      axiosInstance.get('/api/analytics/countries', { params: { range } }),
      axiosInstance.get('/api/analytics/devices', { params: { range } }),
    ])
      .then(([ov, ts, lk, rf, ct, dv]) => {
        if (!active) return;
        if (ov.data?.success) setOverview(ov.data.data);
        if (ts.data?.success) setSeries(ts.data.data.series || []);
        if (lk.data?.success) setTopLinks(lk.data.data || []);
        if (rf.data?.success) setReferrers(rf.data.data || []);
        if (ct.data?.success) setCountries(ct.data.data || []);
        if (dv.data?.success) setDevices(dv.data.data.devices || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [range]);

  const canExport = user?.plan === 'pro' || user?.plan === 'business';

  return (
    <div className="space-y-8">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition ${
                range === r
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#1E293B]/60 text-slate-300 hover:bg-[#1E293B]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {canExport ? (
          <button
            type="button"
            onClick={() => {
              window.location.href = `/api/analytics/export?range=${range}`;
            }}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        ) : (
          <span className="text-xs text-slate-400">CSV export available on Pro & Business</span>
        )}
      </div>

      {overview?.clamped && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Showing the last {overview.effectiveDays} days (your plan&apos;s analytics retention limit is{' '}
          {overview.maxRetentionDays} days).
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#1E293B]/50 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-400">Profile Views</span>
            <Eye className="w-5 h-5 text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-white">{overview?.views ?? 0}</p>
        </div>
        <div className="bg-[#1E293B]/50 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-400">Unique Visitors</span>
            <Users className="w-5 h-5 text-orange-400" />
          </div>
          <p className="text-2xl font-bold text-white">{overview?.uniqueVisitors ?? 0}</p>
        </div>
        <div className="bg-[#1E293B]/50 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-400">Link Clicks</span>
            <MousePointerClick className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-2xl font-bold text-white">{overview?.clicks ?? 0}</p>
        </div>
        <div className="bg-[#1E293B]/50 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-400">Click-Through Rate</span>
            <Percent className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white">{overview?.ctr ?? 0}%</p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-[#1E293B]/50 border border-white/5 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Views & Clicks Over Time</h3>
        {loading ? (
          <div className="h-64 flex items-center justify-center text-slate-400">Loading chart...</div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickFormatter={(v) => formatDateDDMMYYYY(String(v))} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '0.75rem',
                    color: '#fff',
                  }}
                />
                <Area type="monotone" dataKey="views" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                <Area type="monotone" dataKey="clicks" stroke="#a855f7" fill="#a855f7" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Breakdowns */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-[#1E293B]/50 border border-white/5 rounded-xl p-6">
          <h3 className="text-base font-semibold text-white mb-4">Top Links</h3>
          {topLinks.length === 0 ? (
            <p className="text-sm text-slate-400">No link clicks in this range.</p>
          ) : (
            <div className="space-y-2.5">
              {topLinks.slice(0, 8).map((l) => (
                <div key={l.linkId} className="flex items-center justify-between text-sm">
                  <span className="text-slate-200 truncate">{l.title}</span>
                  <span className="text-blue-400 font-semibold">{l.clicks}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#1E293B]/50 border border-white/5 rounded-xl p-6">
          <h3 className="text-base font-semibold text-white mb-4">Top Referrers</h3>
          {referrers.length === 0 ? (
            <p className="text-sm text-slate-400">No referrer data yet.</p>
          ) : (
            <div className="space-y-2.5">
              {referrers.slice(0, 8).map((r) => (
                <div key={r.source} className="flex items-center justify-between text-sm">
                  <span className="text-slate-200 truncate">{r.source}</span>
                  <span className="text-emerald-400 font-semibold">{r.views}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#1E293B]/50 border border-white/5 rounded-xl p-6">
          <h3 className="text-base font-semibold text-white mb-4">Top Countries</h3>
          {countries.length === 0 ? (
            <p className="text-sm text-slate-400">No country data yet.</p>
          ) : (
            <div className="space-y-2.5">
              {countries.slice(0, 8).map((c) => (
                <div key={c.country} className="flex items-center justify-between text-sm">
                  <span className="text-slate-200">{c.country}</span>
                  <span className="text-purple-400 font-semibold">{c.views}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#1E293B]/50 border border-white/5 rounded-xl p-6">
          <h3 className="text-base font-semibold text-white mb-4">Devices</h3>
          {devices.length === 0 ? (
            <p className="text-sm text-slate-400">No device data yet.</p>
          ) : (
            <div className="space-y-2.5">
              {devices.map((d) => (
                <div key={d.name} className="flex items-center justify-between text-sm">
                  <span className="text-slate-200 capitalize">{d.name}</span>
                  <span className="text-amber-400 font-semibold">{d.views}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
