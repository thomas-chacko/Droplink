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
  const [maintenanceMessage, setMaintenanceMessage] = useState(
    'We are performing scheduled maintenance. Please check back shortly.'
  );
  const [signupsEnabled, setSignupsEnabled] = useState(true);
  const [googleLoginEnabled, setGoogleLoginEnabled] = useState(true);
  const [defaultTrialDays, setDefaultTrialDays] = useState(7);
  const [supportEmail, setSupportEmail] = useState('');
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
        setMaintenanceMessage(
          s.maintenanceMessage || 'We are performing scheduled maintenance. Please check back shortly.'
        );
        setSignupsEnabled(s.signupsEnabled !== false);
        setGoogleLoginEnabled(s.googleLoginEnabled !== false);
        setDefaultTrialDays(Number(s.defaultTrialDays ?? 7));
        setSupportEmail(s.supportEmail || '');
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
        maintenanceMessage,
        signupsEnabled,
        googleLoginEnabled,
        defaultTrialDays,
        supportEmail: supportEmail.trim(),
        reservedUsernames: reservedText
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean),
      });
      addToast('Platform settings saved', 'success');
    } catch (err) {
      const apiErr = err as ApiErrorLike;
      addToast(apiErr.response?.data?.message || 'Failed to save settings', 'error');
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
        <p className="text-sm text-text-muted">
          Global platform controls, authentication toggles, and admin management
        </p>
      </div>

      <div className="bg-surface-1 border border-border-subtle rounded-xl p-6 space-y-6">
        <div className="space-y-4">
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-white">Maintenance Mode</p>
              <p className="text-xs text-text-muted">
                Displays a live maintenance notice banner across public pages
              </p>
            </div>
            <input
              type="checkbox"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              className="w-4 h-4 accent-blue-600"
            />
          </label>

          {maintenanceMode && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Maintenance Banner Message
              </label>
              <input
                type="text"
                value={maintenanceMessage}
                onChange={(e) => setMaintenanceMessage(e.target.value)}
                maxLength={300}
                className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
              />
            </div>
          )}
        </div>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <p className="text-sm font-medium text-white">Signups Enabled</p>
            <p className="text-xs text-text-muted">
              Allow new creators to register via email or Google OAuth
            </p>
          </div>
          <input
            type="checkbox"
            checked={signupsEnabled}
            onChange={(e) => setSignupsEnabled(e.target.checked)}
            className="w-4 h-4 accent-blue-600"
          />
        </label>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <p className="text-sm font-medium text-white">Google Sign-In Enabled</p>
            <p className="text-xs text-text-muted">
              Show and allow &ldquo;Continue with Google&rdquo; on Login &amp; Signup
            </p>
          </div>
          <input
            type="checkbox"
            checked={googleLoginEnabled}
            onChange={(e) => setGoogleLoginEnabled(e.target.checked)}
            className="w-4 h-4 accent-blue-600"
          />
        </label>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-white mb-1">Default Trial Days</label>
            <p className="text-xs text-text-muted mb-2">
              Free trial length synced to the Pro Lifetime plan (0 = disable trial).
            </p>
            <input
              type="number"
              min={0}
              max={90}
              value={defaultTrialDays}
              onChange={(e) => setDefaultTrialDays(Number(e.target.value) || 0)}
              className="w-40 px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">
              Public Support Email
            </label>
            <p className="text-xs text-text-muted mb-2">
              Optional email shown on the Contact page for direct inquiries.
            </p>
            <input
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              placeholder="support@droplink.com"
              className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-white mb-1">
            Extra Reserved Usernames
          </label>
          <p className="text-xs text-text-muted mb-2">
            Comma-separated usernames blocked from signup, profile updates, and Google auto-handles.
          </p>
          <textarea
            rows={3}
            value={reservedText}
            onChange={(e) => setReservedText(e.target.value)}
            placeholder="support, billing, official"
            className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
          />
        </div>

        <button
          type="button"
          onClick={handleSaveSettings}
          disabled={saving}
          className="px-5 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-lg disabled:opacity-50 transition"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {user?.role === 'superadmin' && (
        <div className="bg-surface-1 border border-border-subtle rounded-xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Admin Management (Superadmin)</h2>
            <p className="text-xs text-text-muted mt-0.5">
              Promote an existing registered user to Admin/Superadmin, or demote back to User.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs text-text-muted mb-1">User Email</label>
              <input
                type="email"
                placeholder="user@example.com"
                value={promoteEmail}
                onChange={(e) => setPromoteEmail(e.target.value)}
                className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1">Assign Role</label>
              <select
                value={promoteRole}
                onChange={(e) => setPromoteRole(e.target.value as 'admin' | 'superadmin' | 'user')}
                className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-lg text-sm text-white"
              >
                <option value="admin">admin</option>
                <option value="superadmin">superadmin</option>
                <option value="user">user (demote)</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleManageAdmin}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold rounded-lg transition"
            >
              Update Role
            </button>
          </div>

          <div className="divide-y divide-white/5 pt-2">
            {admins.map((a) => (
              <div key={a._id} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <span className="text-white font-medium">@{a.username}</span>{' '}
                  <span className="text-text-muted text-xs">({a.email})</span>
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
