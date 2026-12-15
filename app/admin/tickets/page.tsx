'use client';

import { useCallback, useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import axiosInstance from '@/axios/config';
import { TICKET_STATUSES } from '@/constants/enums';
import { useToastStore } from '@/store/useToastStore';

interface AdminTicket {
  _id: string;
  email: string;
  name?: string;
  subject: string;
  message: string;
  status: string;
  priority: string;
  replies: Array<{ _id: string; authorType: string; message: string }>;
  createdAt: string;
}

export default function AdminTicketsPage() {
  const { addToast } = useToastStore();
  const [tickets, setTickets] = useState<AdminTicket[]>([]);
  const [statusFilter, setStatusFilter] = useState('open');
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});

  const loadTickets = useCallback(() => {
    axiosInstance
      .get('/api/admin/tickets', { params: statusFilter ? { status: statusFilter } : {} })
      .then((res) => {
        if (res.data?.success) setTickets(res.data.data || []);
      });
  }, [statusFilter]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleStatus = async (id: string, status: string) => {
    await axiosInstance.put(`/api/admin/tickets/${id}`, { status });
    addToast(`Ticket marked ${status}`, 'success');
    loadTickets();
  };

  const handleReply = async (id: string) => {
    const text = (replyMap[id] || '').trim();
    if (!text) return;
    await axiosInstance.post(`/api/admin/tickets/${id}`, { message: text, status: 'pending' });
    setReplyMap((prev) => ({ ...prev, [id]: '' }));
    addToast('Reply sent', 'success');
    loadTickets();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Support Inbox</h1>
          <p className="text-sm text-text-muted">Reply to user tickets and contact messages</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-surface-1 border border-border-subtle rounded-xl text-sm text-white"
        >
          <option value="">All Statuses</option>
          {TICKET_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {tickets.length === 0 ? (
        <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-8 text-center text-text-muted">
          No tickets in this view.
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((t) => (
            <div key={t._id} className="bg-surface-1/50 border border-border-subtle rounded-xl p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-white">{t.subject}</h3>
                  <p className="text-xs text-text-muted">
                    {t.name ? `${t.name} · ` : ''}{t.email} · Priority: {t.priority}
                  </p>
                </div>
                <select
                  value={t.status}
                  onChange={(e) => handleStatus(t._id, e.target.value)}
                  className="px-2.5 py-1 bg-bg-primary border border-border-subtle rounded-lg text-xs text-white"
                >
                  {TICKET_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <p className="text-sm text-slate-200">{t.message}</p>
              {t.replies?.length > 0 && (
                <div className="space-y-1.5 border-t border-border-subtle pt-2">
                  {t.replies.map((r) => (
                    <div key={r._id} className="text-xs text-slate-300 bg-white/5 px-3 py-2 rounded">
                      <span className="font-semibold capitalize">{r.authorType}: </span>
                      {r.message}
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={replyMap[t._id] || ''}
                  onChange={(e) => setReplyMap((prev) => ({ ...prev, [t._id]: e.target.value }))}
                  placeholder="Write an admin reply..."
                  className="flex-1 px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => handleReply(t._id)}
                  className="px-3 py-2 bg-brand hover:bg-brand-hover text-white rounded-lg text-xs inline-flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
