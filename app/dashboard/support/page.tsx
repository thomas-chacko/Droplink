'use client';

import { useEffect, useState } from 'react';
import { MessageSquare, Plus, Send } from 'lucide-react';
import axiosInstance from '@/axios/config';
import { useToastStore } from '@/store/useToastStore';
import type { ApiErrorLike } from '@/types/api-error';

interface TicketReply {
  _id: string;
  authorType: 'user' | 'admin';
  message: string;
  createdAt: string;
}

interface Ticket {
  _id: string;
  subject: string;
  message: string;
  status: string;
  priority: string;
  replies: TicketReply[];
  createdAt: string;
}

export default function SupportPage() {
  const { addToast } = useToastStore();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('normal');
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = () => {
    axiosInstance.get('/api/support/tickets').then((res) => {
      if (res.data?.success) setTickets(res.data.data || []);
    });
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleCreate = async () => {
    if (!subject.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      const res = await axiosInstance.post('/api/support/tickets', { subject, message, priority });
      if (res.data?.success) {
        addToast('Ticket created', 'success');
        setSubject('');
        setMessage('');
        loadTickets();
      }
    } catch (err) {
      const apiErr = err as ApiErrorLike;
      addToast(apiErr.response?.data?.message || 'Failed to create ticket', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (id: string) => {
    if (!replyText.trim()) return;
    const res = await axiosInstance.post(`/api/support/tickets/${id}`, { message: replyText });
    if (res.data?.success) {
      setReplyText('');
      setTickets((prev) => prev.map((t) => (t._id === id ? res.data.data : t)));
    }
  };

  const selected = tickets.find((t) => t._id === selectedId) ?? null;

  return (
    <div className="space-y-8">
      <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 rounded-lg">
            <Plus className="w-5 h-5 text-brand-accent" />
          </div>
          <h2 className="text-lg font-semibold text-white">Open a Support Ticket</h2>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="sm:col-span-2 px-4 py-2.5 bg-bg-primary/60 border border-border-subtle rounded-xl text-sm text-white"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="px-4 py-2.5 bg-bg-primary/60 border border-border-subtle rounded-xl text-sm text-white"
          >
            <option value="low">Low Priority</option>
            <option value="normal">Normal Priority</option>
            <option value="high">High Priority</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        <textarea
          rows={3}
          placeholder="Describe your issue..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-4 py-2.5 bg-bg-primary/60 border border-border-subtle rounded-xl text-sm text-white"
        />

        <button
          type="button"
          onClick={handleCreate}
          disabled={submitting || !subject.trim() || !message.trim()}
          className="px-5 py-2.5 bg-brand hover:bg-brand-hover disabled:opacity-50 text-white text-sm font-semibold rounded-xl"
        >
          {submitting ? 'Submitting...' : 'Submit Ticket'}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h3 className="text-base font-semibold text-white">Your Tickets ({tickets.length})</h3>
          {tickets.length === 0 ? (
            <p className="text-sm text-text-muted">No support tickets yet.</p>
          ) : (
            tickets.map((t) => (
              <button
                key={t._id}
                type="button"
                onClick={() => setSelectedId(t._id)}
                className={`w-full text-left p-4 rounded-xl border transition ${
                  selectedId === t._id
                    ? 'bg-brand/15 border-blue-500/40'
                    : 'bg-surface-1/50 border-border-subtle hover:border-white/15'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-white text-sm truncate">{t.subject}</span>
                  <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                    {t.status}
                  </span>
                </div>
                <p className="text-xs text-text-muted line-clamp-2">{t.message}</p>
              </button>
            ))
          )}
        </div>

        <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-5 flex flex-col min-h-[300px]">
          {!selected ? (
            <div className="flex-1 flex flex-col items-center justify-center text-text-muted text-sm">
              <MessageSquare className="w-8 h-8 mb-2 opacity-50" />
              <span>Select a ticket to view the conversation</span>
            </div>
          ) : (
            <div className="flex-1 flex flex-col space-y-4">
              <div>
                <h4 className="font-bold text-white">{selected.subject}</h4>
                <p className="text-xs text-text-muted mt-1">{selected.message}</p>
              </div>
              <div className="flex-1 space-y-2.5 overflow-y-auto max-h-64 border-t border-border-subtle pt-3">
                {selected.replies.map((r) => (
                  <div
                    key={r._id}
                    className={`p-3 rounded-lg text-xs ${
                      r.authorType === 'admin'
                        ? 'bg-blue-500/15 text-blue-100 border border-blue-500/20'
                        : 'bg-white/5 text-slate-200'
                    }`}
                  >
                    <p className="font-semibold mb-0.5 capitalize">{r.authorType}</p>
                    <p>{r.message}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-2 border-t border-border-subtle">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply..."
                  className="flex-1 px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => handleReply(selected._id)}
                  className="px-3 py-2 bg-brand hover:bg-brand-hover text-white rounded-lg"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
