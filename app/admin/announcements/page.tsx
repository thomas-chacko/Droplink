'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import axiosInstance from '@/axios/config';
import { ANNOUNCEMENT_AUDIENCES, ANNOUNCEMENT_TYPES } from '@/constants/enums';
import { useToastStore } from '@/store/useToastStore';

interface AnnouncementRow {
  _id: string;
  title: string;
  body: string;
  type: string;
  audience: string;
  isActive: boolean;
}

export default function AdminAnnouncementsPage() {
  const { addToast } = useToastStore();
  const [items, setItems] = useState<AnnouncementRow[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [type, setType] = useState('info');
  const [audience, setAudience] = useState('all');

  const load = () => {
    axiosInstance.get('/api/admin/announcements').then((res) => {
      if (res.data?.success) setItems(res.data.data || []);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    if (!title.trim() || !body.trim()) return;
    await axiosInstance.post('/api/admin/announcements', { title, body, type, audience });
    addToast('Announcement created', 'success');
    setTitle('');
    setBody('');
    load();
  };

  const handleToggle = async (item: AnnouncementRow) => {
    await axiosInstance.put(`/api/admin/announcements/${item._id}`, { isActive: !item.isActive });
    load();
  };

  const handleDelete = async (id: string) => {
    await axiosInstance.delete(`/api/admin/announcements/${id}`);
    addToast('Announcement deleted', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Announcements</h1>
        <p className="text-sm text-text-muted">Broadcast banners to creators in the dashboard</p>
      </div>

      <div className="bg-surface-1/50 border border-border-subtle rounded-xl p-5 space-y-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-text-muted mb-1">Banner Title</label>
            <input
              type="text"
              placeholder="e.g. New Theme Studio"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-text-muted mb-1">Banner Style (Type)</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
            >
              {ANNOUNCEMENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-text-muted mb-1">Target Audience</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
            >
              {ANNOUNCEMENT_AUDIENCES.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1">Announcement Message</label>
          <textarea
            rows={2}
            placeholder="Message shown at the top of creators' dashboards..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
          />
        </div>
        <button
          type="button"
          onClick={handleCreate}
          disabled={!title.trim() || !body.trim()}
          className="px-4 py-2 bg-brand hover:bg-brand-hover disabled:opacity-50 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Publish Banner
        </button>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item._id}
            className="bg-surface-1/50 border border-border-subtle rounded-xl p-4 flex items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 text-xs mb-1">
                <span className="font-bold text-white text-sm">{item.title}</span>
                <span className="px-2 py-0.5 rounded-full bg-white/10 text-slate-300">{item.audience}</span>
                <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300">{item.type}</span>
              </div>
              <p className="text-xs text-text-muted">{item.body}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleToggle(item)}
                className={`text-xs px-2.5 py-1 rounded-full ${
                  item.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-text-muted'
                }`}
              >
                {item.isActive ? 'Active' : 'Paused'}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item._id)}
                className="p-1.5 text-text-muted hover:text-red-400"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
