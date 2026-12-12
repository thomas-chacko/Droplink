'use client';

import { useEffect, useState } from 'react';
import { Globe, Plus, Trash2, CheckCircle2, Clock, AlertCircle, RefreshCw } from 'lucide-react';
import axiosInstance from '@/axios/config';
import { useAuthStore } from '@/store/useAuthStore';
import { useToastStore } from '@/store/useToastStore';
import type { ApiErrorLike } from '@/types/api-error';

interface DomainItem {
  _id: string;
  hostname: string;
  status: 'pending' | 'verified' | 'failed';
  verificationToken: string;
  error?: string;
}

export default function DomainsPage() {
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const [domains, setDomains] = useState<DomainItem[]>([]);
  const [hostname, setHostname] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const maxDomains = user?.limits?.maxCustomDomains ?? 0;

  useEffect(() => {
    axiosInstance
      .get('/api/domains')
      .then((res) => {
        if (res.data?.success) setDomains(res.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async () => {
    if (!hostname.trim()) return;
    setAdding(true);
    try {
      const res = await axiosInstance.post('/api/domains', { hostname: hostname.trim() });
      if (res.data?.success) {
        setDomains((prev) => [res.data.data, ...prev]);
        setHostname('');
        addToast('Domain added', 'success');
      }
    } catch (err) {
      const apiErr = err as ApiErrorLike;
      addToast(apiErr.response?.data?.message || 'Failed to add domain', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleVerify = async (id: string) => {
    setVerifyingId(id);
    try {
      const res = await axiosInstance.post(`/api/domains/${id}/verify`);
      if (res.data?.success) {
        setDomains((prev) => prev.map((d) => (d._id === id ? res.data.data : d)));
        addToast('Domain verified!', 'success');
      }
    } catch (err) {
      const apiErr = err as ApiErrorLike;
      addToast(apiErr.response?.data?.message || 'DNS verification failed', 'error');
    } finally {
      setVerifyingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    await axiosInstance.delete(`/api/domains/${id}`);
    setDomains((prev) => prev.filter((d) => d._id !== id));
    addToast('Domain removed', 'success');
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="bg-[#1E293B]/50 border border-white/5 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <Globe className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Custom Domains</h2>
              <p className="text-xs text-slate-400">
                {maxDomains === 0
                  ? 'Custom domains require Pro or Business.'
                  : `${domains.length} of ${maxDomains} custom domains used`}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="links.yourdomain.com"
            value={hostname}
            onChange={(e) => setHostname(e.target.value)}
            disabled={maxDomains === 0 || adding}
            className="flex-1 px-4 py-2.5 bg-[#0B1120]/60 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 disabled:opacity-50"
          />
          <button
            type="button"
            onClick={handleAdd}
            disabled={maxDomains === 0 || adding || !hostname.trim()}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            {adding ? 'Adding...' : 'Add Domain'}
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Loading domains...</p>
      ) : domains.length === 0 ? (
        <div className="bg-[#1E293B]/30 border border-white/5 border-dashed rounded-xl p-8 text-center text-slate-400 text-sm">
          No custom domains configured yet.
        </div>
      ) : (
        <div className="space-y-4">
          {domains.map((d) => (
            <div key={d._id} className="bg-[#1E293B]/50 border border-white/5 rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">{d.hostname}</span>
                    {d.status === 'verified' ? (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verified
                      </span>
                    ) : d.status === 'failed' ? (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-red-500/15 text-red-300">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Failed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">
                        <Clock className="w-3.5 h-3.5" />
                        Pending DNS
                      </span>
                    )}
                  </div>
                  {d.error && <p className="text-xs text-red-300 mt-1">{d.error}</p>}
                </div>

                <div className="flex items-center gap-2">
                  {d.status !== 'verified' && (
                    <button
                      type="button"
                      onClick={() => handleVerify(d._id)}
                      disabled={verifyingId === d._id}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${verifyingId === d._id ? 'animate-spin' : ''}`} />
                      Verify DNS
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(d._id)}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {d.status !== 'verified' && (
                <div className="bg-[#0B1120]/70 border border-white/5 rounded-lg p-3 text-xs text-slate-300 space-y-1">
                  <p className="font-semibold text-white">DNS Setup Instructions:</p>
                  <p>
                    1. Add a <span className="font-mono text-blue-300">TXT</span> record at{' '}
                    <span className="font-mono text-yellow-300">_droplink.{d.hostname}</span> with value:
                  </p>
                  <p className="font-mono bg-black/30 px-2 py-1 rounded select-all text-emerald-300">
                    {d.verificationToken}
                  </p>
                  <p>
                    2. Point a <span className="font-mono text-blue-300">CNAME</span> record for{' '}
                    <span className="font-mono text-yellow-300">{d.hostname}</span> to your app host.
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
