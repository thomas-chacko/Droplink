'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Eye, Loader2, MousePointerClick } from 'lucide-react';
import axiosInstance from '@/axios/config';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatDateDDMMYYYY } from '@/lib/date';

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

type ActivityFilter = 'all' | 'view' | 'click';

const PAGE_SIZE = 20;

export default function ActivityPage() {
  const [filter, setFilter] = useState<ActivityFilter>('all');
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const sentinelRef = useRef<HTMLDivElement>(null);

  const fetchPage = useCallback(
    async (targetPage: number, activeFilter: ActivityFilter, append: boolean) => {
      if (append) setLoadingMore(true);
      else setLoading(true);

      try {
        const res = await axiosInstance.get(
          `/api/analytics/activity?page=${targetPage}&limit=${PAGE_SIZE}&type=${activeFilter}`
        );
        if (res.data?.success) {
          const nextItems: ActivityItem[] = res.data.data || [];
          const meta = res.data.meta || {};
          setItems((prev) => (append ? [...prev, ...nextItems] : nextItems));
          setPage(targetPage);
          setTotal(typeof meta.total === 'number' ? meta.total : nextItems.length);
          setHasMore(Boolean(meta.hasMore));
        }
      } catch {
        // Ignore transient errors
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchPage(1, filter, false);
  }, [filter, fetchPage]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || loading || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          fetchPage(page + 1, filter, true);
        }
      },
      { rootMargin: '120px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, page, filter, fetchPage]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-border-subtle text-slate-300 hover:text-white transition"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h2 className="text-lg font-bold text-white">All Activity</h2>
            <p className="text-xs text-text-muted">
              {loading ? 'Loading events...' : `${total} total events within your plan retention`}
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-xl bg-surface-1 border border-border-subtle p-1 self-start sm:self-auto">
          {(
            [
              { value: 'all', label: 'All' },
              { value: 'view', label: 'Views' },
              { value: 'click', label: 'Clicks' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                filter === tab.value
                  ? 'bg-brand text-white shadow'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-surface-1/40 border border-border-subtle rounded-2xl p-4 sm:p-6">
        {loading ? (
          <div className="space-y-2.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="text-sm text-text-muted py-10 text-center">
            No activity events found for this filter.
          </p>
        ) : (
          <div className="space-y-2.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 p-3.5 bg-bg-primary/60 rounded-xl border border-border-subtle"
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
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      {item.countryName && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-border-subtle">
                          {item.countryName}
                        </span>
                      )}
                      {(item.browser || item.device) && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-border-subtle">
                          {[item.browser, item.os].filter(Boolean).join(' · ') || item.device}
                        </span>
                      )}
                      {item.referrer && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20 truncate max-w-[220px]">
                          {item.referrer === 'Direct' ? 'Direct' : `via ${item.referrer}`}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <span className="text-xs text-text-muted shrink-0 pl-11 sm:pl-0">
                  {formatDateDDMMYYYY(item.createdAt)} ·{' '}
                  {new Date(item.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}

            {/* Scroll sentinel + fallback Load More button */}
            <div ref={sentinelRef} className="pt-4 flex justify-center">
              {loadingMore ? (
                <div className="inline-flex items-center gap-2 text-xs text-text-muted py-2">
                  <Loader2 className="w-4 h-4 animate-spin text-brand-accent" />
                  <span>Loading more...</span>
                </div>
              ) : hasMore ? (
                <button
                  type="button"
                  onClick={() => fetchPage(page + 1, filter, true)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-border-subtle text-xs font-semibold text-slate-200 transition"
                >
                  Load More
                </button>
              ) : (
                <p className="text-xs text-slate-500 py-2">You&apos;ve reached the end of your activity.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
