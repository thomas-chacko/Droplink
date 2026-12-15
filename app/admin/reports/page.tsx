'use client';

import { useCallback, useEffect, useState } from 'react';
import axiosInstance from '@/axios/config';
import { REPORT_STATUSES } from '@/constants/enums';
import { formatDateTimeDDMMYYYY } from '@/lib/date';
import { useToastStore } from '@/store/useToastStore';

interface ReportRow {
  _id: string;
  targetType: string;
  reason: string;
  details?: string;
  status: string;
  targetUserId?: { username?: string };
  targetLinkId?: { title?: string; url?: string };
  createdAt: string;
}

export default function AdminReportsPage() {
  const { addToast } = useToastStore();
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [status, setStatus] = useState('open');
  const [loading, setLoading] = useState(true);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/api/admin/reports', {
        params: status ? { status } : {},
      });
      if (res.data?.success) setReports(res.data.data);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleUpdateStatus = async (id: string, nextStatus: string) => {
    await axiosInstance.put(`/api/admin/reports/${id}`, { status: nextStatus });
    addToast(`Report marked ${nextStatus}`, 'success');
    loadReports();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Abuse Reports</h1>
          <p className="text-sm text-text-muted">Review and resolve reported profiles and links</p>
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 bg-surface-1 border border-border-subtle rounded-xl text-sm text-white"
        >
          <option value="">All Statuses</option>
          {REPORT_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-text-muted">Loading reports...</div>
      ) : reports.length === 0 ? (
        <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-8 text-center text-text-muted">
          No reports in this queue.
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div key={report._id} className="bg-surface-1/50 border border-border-subtle rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs mb-1">
                  <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 uppercase font-semibold">
                    {report.reason}
                  </span>
                  <span className="text-text-muted">{report.targetType}</span>
                  <span className="text-slate-500">{formatDateTimeDDMMYYYY(report.createdAt)}</span>
                </div>
                <p className="text-sm text-white font-medium">
                  Target: @{report.targetUserId?.username || 'unknown'}
                  {report.targetLinkId?.title ? ` — ${report.targetLinkId.title}` : ''}
                </p>
                {report.details && <p className="text-xs text-text-muted mt-1">{report.details}</p>}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(report._id, 'resolved')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 text-xs font-medium"
                >
                  Resolve
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(report._id, 'dismissed')}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-medium"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
