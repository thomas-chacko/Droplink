'use client';

import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import axiosInstance from '@/axios/config';
import { useToastStore } from '@/store/useToastStore';

interface AdminLinkRow {
  _id: string;
  title: string;
  url?: string;
  isActive: boolean;
  isFlagged: boolean;
  userId?: { username?: string; email?: string };
}

export default function AdminLinksPage() {
  const { addToast } = useToastStore();
  const [links, setLinks] = useState<AdminLinkRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [flaggedOnly, setFlaggedOnly] = useState(false);

  const loadLinks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/api/admin/links', {
        params: { ...(q ? { q } : {}), ...(flaggedOnly ? { flagged: 'true' } : {}) },
      });
      if (res.data?.success) setLinks(res.data.data);
    } finally {
      setLoading(false);
    }
  }, [q, flaggedOnly]);

  useEffect(() => {
    loadLinks();
  }, [loadLinks]);

  const handleModerate = async (id: string, patch: { isActive?: boolean; isFlagged?: boolean }) => {
    await axiosInstance.put(`/api/admin/links/${id}`, patch);
    addToast('Link updated', 'success');
    loadLinks();
  };

  const handleDelete = async (id: string) => {
    await axiosInstance.delete(`/api/admin/links/${id}`);
    addToast('Link deleted', 'success');
    loadLinks();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Links Moderation</h1>
        <p className="text-sm text-text-muted">Review, flag, disable, or remove links</p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search title or URL..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-surface-1/60 border border-border-subtle rounded-xl text-sm text-white"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={flaggedOnly}
            onChange={(e) => setFlaggedOnly(e.target.checked)}
          />
          <span>Flagged only</span>
        </label>
      </div>

      <div className="bg-surface-1/50 border border-border-subtle rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-subtle text-text-muted text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Link</th>
              <th className="px-4 py-3">Owner</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-text-muted">Loading links...</td>
              </tr>
            ) : links.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-text-muted">No links found.</td>
              </tr>
            ) : (
              links.map((link) => (
                <tr key={link._id} className="hover:bg-white/5">
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{link.title}</div>
                    {link.url && <div className="text-xs text-text-muted truncate max-w-md">{link.url}</div>}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-300">
                    @{link.userId?.username || 'unknown'}
                  </td>
                  <td className="px-4 py-3 text-xs space-x-2">
                    <span className={link.isActive ? 'text-emerald-400' : 'text-slate-500'}>
                      {link.isActive ? 'Active' : 'Disabled'}
                    </span>
                    {link.isFlagged && (
                      <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-300">Flagged</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => handleModerate(link._id, { isFlagged: !link.isFlagged })}
                      className="text-xs px-2.5 py-1 rounded bg-white/5 hover:bg-white/10"
                    >
                      {link.isFlagged ? 'Unflag' : 'Flag'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleModerate(link._id, { isActive: !link.isActive })}
                      className="text-xs px-2.5 py-1 rounded bg-white/5 hover:bg-white/10"
                    >
                      {link.isActive ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(link._id)}
                      className="text-xs px-2.5 py-1 rounded bg-red-500/20 text-red-300 hover:bg-red-500/30"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
