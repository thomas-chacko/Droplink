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
import {
  Clock,
  Download,
  Eye,
  Globe,
  Laptop,
  MousePointerClick,
  Percent,
  Smartphone,
  Trophy,
  Users,
} from 'lucide-react';
import axiosInstance from '@/axios/config';
import { AnalyticsSkeleton } from '@/components/ui/Skeleton';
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
  url?: string;
  clicks: number;
  totalClicks?: number;
  lastClickedAt?: string;
}

interface ReferrerRow {
  source: string;
  views: number;
}

interface CountryRow {
  code?: string | null;
  country: string;
  views: number;
}

interface BreakdownRow {
  name: string;
  views: number;
}

const RANGES = ['7d', '30d', '90d', '365d'] as const;

function formatDateTime(value?: string): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return `${formatDateDDMMYYYY(d)} · ${d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

function BreakdownCard({
  title,
  emptyText,
  rows,
  barColor,
  valueColor,
  capitalizeLabels = false,
}: {
  title: string;
  emptyText: string;
  rows: Array<{ label: string; count: number }>;
  barColor: string;
  valueColor: string;
  capitalizeLabels?: boolean;
}) {
  const max = Math.max(1, ...rows.map((r) => r.count));

  return (
    <div className="bg-surface-1/50 border border-border-subtle rounded-2xl p-6">
      <h3 className="text-base font-semibold text-white mb-4">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-text-muted">{emptyText}</p>
      ) : (
        <div className="space-y-3">
          {rows.slice(0, 8).map((row) => (
            <div key={row.label} className="space-y-1">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className={`text-slate-200 truncate ${capitalizeLabels ? 'capitalize' : ''}`}>
                  {row.label}
                </span>
                <span className={`${valueColor} font-semibold shrink-0`}>{row.count}</span>
              </div>
              <div className="h-1.5 bg-slate-800/90 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${barColor}`}
                  style={{ width: `${Math.max(4, Math.round((row.count / max) * 100))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AnalyticsPage() {
  const { user } = useAuthStore();
  const [range, setRange] = useState<(typeof RANGES)[number]>('7d');
  const [overview, setOverview] = useState<Overview | null>(null);
  const [series, setSeries] = useState<SeriesPoint[]>([]);
  const [topLinks, setTopLinks] = useState<TopLink[]>([]);
  const [referrers, setReferrers] = useState<ReferrerRow[]>([]);
  const [countries, setCountries] = useState<CountryRow[]>([]);
  const [devices, setDevices] = useState<BreakdownRow[]>([]);
  const [browsers, setBrowsers] = useState<BreakdownRow[]>([]);
  const [osList, setOsList] = useState<BreakdownRow[]>([]);
  const [csvExportFree, setCsvExportFree] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/public/features', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => {
        if (json?.success && json.data?.featureGates?.features?.csvExport === 'free') {
          setCsvExportFree(true);
        }
      })
      .catch(() => {});
  }, []);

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
        if (dv.data?.success) {
          setDevices(dv.data.data.devices || []);
          setBrowsers(dv.data.data.browsers || []);
          setOsList(dv.data.data.os || []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [range]);

  const canExport = csvExportFree || user?.plan === 'pro' || user?.plan === 'business';
  const mostClickedLink = topLinks[0] ?? null;
  const latestClickedLink =
    [...topLinks]
      .filter((l) => l.lastClickedAt)
      .sort(
        (a, b) =>
          new Date(b.lastClickedAt || 0).getTime() - new Date(a.lastClickedAt || 0).getTime()
      )[0] ?? null;

  const maxLinkClicks = Math.max(1, ...topLinks.map((l) => l.clicks));

  if (loading && !overview) {
    return <AnalyticsSkeleton />;
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition ${
                range === r
                  ? 'bg-brand text-white'
                  : 'bg-surface-1/60 text-slate-300 hover:bg-surface-1'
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
            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-border-subtle rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2 transition"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        ) : (
          <span className="text-xs text-text-muted">CSV export available on Pro &amp; Business</span>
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
        <div className="bg-surface-1/50 border border-border-subtle rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-text-muted">Profile Views</span>
            <Eye className="w-5 h-5 text-brand-accent" />
          </div>
          <p className="text-2xl font-bold text-white">{overview?.views ?? 0}</p>
        </div>
        <div className="bg-surface-1/50 border border-border-subtle rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-text-muted">Unique Visitors</span>
            <Users className="w-5 h-5 text-orange-400" />
          </div>
          <p className="text-2xl font-bold text-white">{overview?.uniqueVisitors ?? 0}</p>
        </div>
        <div className="bg-surface-1/50 border border-border-subtle rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-text-muted">Link Clicks</span>
            <MousePointerClick className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-2xl font-bold text-white">{overview?.clicks ?? 0}</p>
        </div>
        <div className="bg-surface-1/50 border border-border-subtle rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-text-muted">Click-Through Rate</span>
            <Percent className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white">{overview?.ctr ?? 0}%</p>
        </div>
      </div>

      {/* Link Highlights: Most Clicked & Latest Clicked */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-surface-1/50 border border-border-subtle rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1">
              <Trophy className="w-3.5 h-3.5" />
              <span>Most Clicked Link ({range})</span>
            </div>
            <p className="text-base font-bold text-white truncate">
              {mostClickedLink ? mostClickedLink.title : 'No clicks yet'}
            </p>
            <p className="text-xs text-text-muted mt-0.5">
              {mostClickedLink
                ? `${mostClickedLink.clicks} clicks in ${range} · ${mostClickedLink.totalClicks ?? mostClickedLink.clicks} all-time`
                : 'Share your profile to start collecting click data'}
            </p>
          </div>
          {mostClickedLink && (
            <span className="text-2xl font-bold text-amber-300 shrink-0">
              {mostClickedLink.clicks}
            </span>
          )}
        </div>

        <div className="bg-surface-1/50 border border-border-subtle rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 uppercase tracking-wider mb-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Latest Clicked Link</span>
            </div>
            <p className="text-base font-bold text-white truncate">
              {latestClickedLink ? latestClickedLink.title : 'No recent clicks'}
            </p>
            <p className="text-xs text-text-muted mt-0.5">
              {latestClickedLink?.lastClickedAt
                ? `Last clicked ${formatDateTime(latestClickedLink.lastClickedAt)}`
                : 'Waiting for your next link click'}
            </p>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-surface-1/50 border border-border-subtle rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Views &amp; Clicks Over Time</h3>
        {loading ? (
          <div className="h-64 flex items-center justify-center text-text-muted">Loading chart...</div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey="date"
                  stroke="#94a3b8"
                  fontSize={12}
                  tickFormatter={(v) => formatDateDDMMYYYY(String(v))}
                />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  labelFormatter={(label) => formatDateDDMMYYYY(String(label))}
                  contentStyle={{
                    backgroundColor: '#111318',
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

      {/* Detailed Link Performance */}
      <div className="bg-surface-1/50 border border-border-subtle rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-white">Link Click Performance</h3>
            <p className="text-xs text-text-muted">
              Clicks per link in the last {range}, all-time total, and latest click timestamp
            </p>
          </div>
        </div>
        {topLinks.length === 0 ? (
          <p className="text-sm text-text-muted">No link clicks recorded in this range.</p>
        ) : (
          <div className="space-y-3">
            {topLinks.slice(0, 10).map((l, idx) => (
              <div key={l.linkId} className="p-3.5 rounded-xl bg-bg-primary/60 border border-border-subtle space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-blue-500/15 text-blue-300 text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{l.title}</p>
                      {l.url && <p className="text-xs text-slate-500 truncate">{l.url}</p>}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs pl-8 sm:pl-0 shrink-0">
                    <span className="px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 font-semibold">
                      {l.clicks} in {range}
                    </span>
                    {typeof l.totalClicks === 'number' && (
                      <span className="text-text-muted">{l.totalClicks} total</span>
                    )}
                    {l.lastClickedAt && (
                      <span className="text-slate-500">Last: {formatDateTime(l.lastClickedAt)}</span>
                    )}
                  </div>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-linear-to-r from-blue-500 to-purple-500 rounded-full"
                    style={{ width: `${Math.max(4, Math.round((l.clicks / maxLinkClicks) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Audience Breakdowns: Countries, Referrers, Devices, Browsers, OS */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <BreakdownCard
          title="Top Countries"
          emptyText="No country data yet."
          rows={countries.map((c) => ({ label: c.country, count: c.views }))}
          barColor="bg-purple-500"
          valueColor="text-purple-400"
        />
        <BreakdownCard
          title="Top Referrers"
          emptyText="No referrer data yet."
          rows={referrers.map((r) => ({ label: r.source, count: r.views }))}
          barColor="bg-emerald-500"
          valueColor="text-emerald-400"
        />
        <BreakdownCard
          title="Devices"
          emptyText="No device data yet."
          rows={devices.map((d) => ({ label: d.name, count: d.views }))}
          barColor="bg-amber-500"
          valueColor="text-amber-400"
          capitalizeLabels
        />
        <BreakdownCard
          title="Browsers"
          emptyText="No browser data yet."
          rows={browsers.map((b) => ({ label: b.name, count: b.views }))}
          barColor="bg-blue-500"
          valueColor="text-brand-accent"
        />
        <BreakdownCard
          title="Operating Systems"
          emptyText="No OS data yet."
          rows={osList.map((o) => ({ label: o.name, count: o.views }))}
          barColor="bg-cyan-500"
          valueColor="text-cyan-400"
        />

        {/* Quick Device/OS Summary Card */}
        <div className="bg-surface-1/50 border border-border-subtle rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-300">
              <Globe className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-semibold text-white">Audience Snapshot</span>
            </div>
            <p className="text-xs text-text-muted leading-relaxed">
              Top country: <span className="text-white font-medium">{countries[0]?.country || '—'}</span>
              <br />
              Top browser: <span className="text-white font-medium">{browsers[0]?.name || '—'}</span>
              <br />
              Top OS: <span className="text-white font-medium">{osList[0]?.name || '—'}</span>
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-text-muted pt-2 border-t border-border-subtle">
            <Smartphone className="w-4 h-4 text-amber-400 shrink-0" />
            <Laptop className="w-4 h-4 text-brand-accent shrink-0" />
            <span>Privacy-first, cookieless tracking</span>
          </div>
        </div>
      </div>
    </div>
  );
}
