'use client';

import { useEffect, useState } from 'react';
import axiosInstance from '@/axios/config';
import { formatDateTimeDDMMYYYY } from '@/lib/date';

interface AuditRow {
  _id: string;
  action: string;
  targetType: string;
  targetId?: string;
  actorId?: { username?: string; email?: string; role?: string };
  ip?: string;
  createdAt: string;
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');

  useEffect(() => {
    let active = true;
    axiosInstance
      .get('/api/admin/audit-logs', { params: actionFilter ? { action: actionFilter } : {} })
      .then((res) => {
        if (active && res.data?.success) setLogs(res.data.data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [actionFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Audit Logs</h1>
          <p className="text-sm text-text-muted">Immutable record of all admin mutations</p>
        </div>
        <input
          type="text"
          placeholder="Filter by action (e.g. user.suspend)"
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-3 py-2 bg-surface-1 border border-border-subtle rounded-xl text-sm text-white w-full sm:w-64"
        />
      </div>

      <div className="bg-surface-1/50 border border-border-subtle rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-subtle text-text-muted text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-text-muted">Loading logs...</td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-text-muted">No audit logs yet.</td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log._id} className="hover:bg-white/5">
                  <td className="px-4 py-3 text-xs text-text-muted">
                    {formatDateTimeDDMMYYYY(log.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-xs text-white">
                    @{log.actorId?.username || 'system'}
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-blue-300">{log.action}</td>
                  <td className="px-4 py-3 text-xs text-slate-300">
                    {log.targetType} {log.targetId ? `(${log.targetId})` : ''}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{log.ip || 'unknown'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
