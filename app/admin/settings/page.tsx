'use client';

import { useEffect, useState } from 'react';
import axiosInstance from '@/axios/config';
import { useAuthStore } from '@/store/useAuthStore';
import { useToastStore } from '@/store/useToastStore';
import type { ApiErrorLike } from '@/types/api-error';

interface AdminUser {
  _id: string;
  username: string;
  email: string;
  role: string;
}

export default function AdminSettingsPage() {
  const { user } = useAuthStore();
  const { addToast } = useToastStore();

  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [signupsEnabled, setSignupsEnabled] = useState(true);
  const [defaultTrialDays, setDefaultTrialDays] = useState(14);
  const [reservedText, setReservedText] = useState('');
  const [saving, setSaving] = useState(false);

  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [promoteEmail, setPromoteEmail] = useState('');
  const [promoteRole, setPromoteRole] = useState<'admin' | 'superadmin' | 'user'>('admin');

  useEffect(() => {
    axiosInstance.get('/api/admin/settings').then((res) => {
      if (res.data?.success) {
        const s = res.data.data;
        setMaintenanceMode(Boolean(s.maintenanceMode));
        setSignupsEnabled(s.signupsEnabled !== false);
        setDefaultTrialDays(Number(s.defaultTrialDays ?? 14));
        setReservedText((s.reservedUsernames || []).join(', '));
      }
    });

    if (user?.role === 'superadmin') {
      axiosInstance
        .get('/api/admin/admins')
        .then((res) => {
          if (res.data?.success) setAdmins(res.data.data);
        })
        .catch(() => {});
    }
  }, [user?.role]);

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      await axiosInstance.put('/api/admin/settings', {
        maintenanceMode,
        signupsEnabled,
        defaultTrialDays,
        reservedUsernames: reservedText
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean),
      });
      addToast('Platform settings saved', 'success');
    } catch {
      addToast('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleManageAdmin = async () => {
    try {
      const res = await axiosInstance.post('/api/admin/admins', {
        email: promoteEmail,
        role: promoteRole,
      });
      addToast(res.data?.message || 'Role updated', 'success');
      setPromoteEmail('');
      const list = await axiosInstance.get('/api/admin/admins');
      if (list.data?.success) setAdmins(list.data.data);
    } catch (err) {
      const apiErr = err as ApiErrorLike;
      addToast(apiErr.response?.data?.message || 'Failed to update role', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Platform Settings</h1>
        <p className="text-sm text-slate-400">Global toggles and admin management</p>
      </div>

      <div className="bg-[#1E293B]/50 border border-white/5 rounded-xl p-6 space-y-5">
        <label className="flex items-center justify-between cursor-pointer">
          <div>
            <p className="text-sm font-medium text-white">Maintenance Mode</p>
            <p className="text-xs text-slate-400">Temporarily show maintenance notice to visitors</p>
          </div>
          <input
            type="checkbox"
            checked={maintenanceMode}
            onChange={(e) => setMaintenanceMode(e.target.checked)}
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer">
          <div>
            <p className="text-sm font-medium text-white">Signups Enabled</p>
            <p className="text-xs text-slate-400">Allow new creators to register</p>
          </div>
          <input
            type="checkbox"
            checked={signupsEnabled}
            onChange={(e) => setSignupsEnabled(e.target.checked)}
          />
        </label>

        <div>
          <label className="block text-sm font-medium text-white mb-1">Default Trial Days</label>
          <p className="text-xs text-slate-400 mb-2">
            Number of free trial days applied to Pro &amp; Business plans across Pricing and Dashboard.
          </p>
          <input
            type="number"
            value={defaultTrialDays}
            onChange={(e) => setDefaultTrialDays(Number(e.target.value) || 0)}
            className="w-40 px-3 py-2 bg-[#0B1120] border border-white/10 rounded-lg text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-white mb-1">
            Extra Reserved Usernames
          </label>
          <p className="text-xs text-slate-400 mb-2">
            Comma-separated usernames blocked from signup (e.g. brand names or internal routes).
          </p>
          <textarea
            rows={3}
            value={reservedText}
            onChange={(e) => setReservedText(e.target.value)}
            placeholder="support, billing, official"
            className="w-full px-3 py-2 bg-[#0B1120] border border-white/10 rounded-lg text-sm text-white"
          />
        </div>

        <button
          type="button"
          onClick={handleSaveSettings}
          disabled={saving}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {user?.role === 'superadmin' && (
        <div className="bg-[#1E293B]/50 border border-white/5 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Admin Management (Superadmin)</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Promote an existing registered user to Admin/Superadmin, or demote back to User.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs text-slate-400 mb-1">User Email</label>
              <input
                type="email"
                placeholder="user@example.com"
                value={promoteEmail}
                onChange={(e) => setPromoteEmail(e.target.value)}
                className="w-full px-3 py-2 bg-[#0B1120] border border-white/10 rounded-lg text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Assign Role</label>
              <select
                value={promoteRole}
                onChange={(e) => setPromoteRole(e.target.value as 'admin' | 'superadmin' | 'user')}
                className="w-full px-3 py-2 bg-[#0B1120] border border-white/10 rounded-lg text-sm text-white"
              >
                <option value="admin">admin</option>
                <option value="superadmin">superadmin</option>
                <option value="user">user (demote)</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleManageAdmin}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold rounded-lg"
            >
              Update Role
            </button>
          </div>

          <div className="divide-y divide-white/5 pt-2">
            {admins.map((a) => (
              <div key={a._id} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <span className="text-white font-medium">@{a.username}</span>{' '}
                  <span className="text-slate-400 text-xs">({a.email})</span>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300">
                  {a.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
