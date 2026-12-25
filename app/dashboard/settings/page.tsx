'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  User,
  Lock,
  Trash2,
  Eye,
  EyeOff,
  Monitor,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Crown,
  Download,
  LogOut,
  Smartphone,
} from 'lucide-react';
import axiosInstance from '@/axios/config';
import { authServices, SessionItem } from '@/services/authServices';
import { formatDateDDMMYYYY } from '@/lib/date';
import { extractApiErrorMessage } from '@/lib/api-error';
import { userServices } from '@/services/userServices';
import { useAuthStore } from '@/store/useAuthStore';
import { usePwaStore } from '@/store/usePwaStore';
import { useToastStore } from '@/store/useToastStore';
import type { ApiErrorLike } from '@/types/api-error';

function formatSessionDevice(ua: string): { label: string; isMobile: boolean } {
  if (!ua) return { label: 'Unknown Device', isMobile: false };
  const isMobile = /mobile|android|iphone|ipad/i.test(ua);

  let browser = 'Browser';
  if (/edg\//i.test(ua)) browser = 'Edge';
  else if (/opr\//i.test(ua) || /opera/i.test(ua)) browser = 'Opera';
  else if (/chrome|crios/i.test(ua)) browser = 'Chrome';
  else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';
  else if (/safari/i.test(ua)) browser = 'Safari';

  let os = '';
  if (/windows/i.test(ua)) os = 'Windows';
  else if (/iphone/i.test(ua)) os = 'iPhone';
  else if (/ipad/i.test(ua)) os = 'iPad';
  else if (/mac os x|macintosh/i.test(ua)) os = 'macOS';
  else if (/android/i.test(ua)) os = 'Android';
  else if (/linux/i.test(ua)) os = 'Linux';

  return {
    label: os ? `${browser} on ${os}` : browser,
    isMobile,
  };
}

function formatSessionIp(ip: string): string {
  if (!ip || ip === '::1' || ip === '127.0.0.1' || ip === '::ffff:127.0.0.1') {
    return 'Localhost';
  }
  return ip.replace(/^::ffff:/, '');
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, setUser, updateUser, clearAuth } = useAuthStore();
  const { deferredPrompt, isInstalled, setDeferredPrompt, setInstalled } = usePwaStore();
  const { addToast } = useToastStore();
  const [installingApp, setInstallingApp] = useState(false);

  const isIos =
    typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent);

  const handleInstallApp = async () => {
    if (!deferredPrompt) {
      addToast(
        isIos
          ? 'In Safari, tap the Share icon and choose "Add to Home Screen".'
          : 'Click the Install icon in your browser address bar or menu to install Droplink.',
        'info'
      );
      return;
    }
    setInstallingApp(true);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstalled(true);
        addToast('Droplink app installed!', 'success');
      }
      setDeferredPrompt(null);
    } finally {
      setInstallingApp(false);
    }
  };

  const [username, setUsername] = useState(user?.username || '');
  const [isPublic, setIsPublic] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [weeklyDigestIsPro, setWeeklyDigestIsPro] = useState(true);
  const [hideBranding, setHideBranding] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    available?: boolean;
    reason?: string;
  }>({ checking: false });
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountMessage, setAccountMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmCancelPlan, setConfirmCancelPlan] = useState(false);
  const [cancelingPlan, setCancelingPlan] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (user?.username) {
      setUsername(user.username);
    }
    userServices
      .getMe()
      .then((res) => {
        if (res.success && res.data?.settings) {
          setIsPublic(res.data.settings.isPublic !== false);
          setWeeklyDigest(res.data.settings.weeklyDigest !== false);
          setHideBranding(Boolean(res.data.settings.hideBranding));
        }
      })
      .catch(() => {});
    fetch('/api/public/features', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => {
        if (json?.success && json.data?.featureGates?.features?.weeklyDigest) {
          setWeeklyDigestIsPro(json.data.featureGates.features.weeklyDigest === 'pro');
        }
      })
      .catch(() => {});
  }, [user?.username]);

  useEffect(() => {
    let active = true;
    authServices
      .getSessions()
      .then((res) => {
        if (active && res.success) setSessions(res.data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingSessions(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const trimmed = username.trim().toLowerCase();
    if (!trimmed || trimmed === user?.username) {
      setUsernameStatus({ checking: false });
      return;
    }

    const timer = setTimeout(async () => {
      setUsernameStatus({ checking: true });
      try {
        const res = await userServices.checkUsernameAvailable(trimmed);
        setUsernameStatus({
          checking: false,
          available: res.data.available,
          reason: res.data.reason,
        });
      } catch {
        setUsernameStatus({ checking: false });
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [username, user?.username]);

  const handleSaveAccount = async () => {
    setAccountMessage(null);
    setSavingAccount(true);
    try {
      const res = await userServices.updateMe({ username: username.trim().toLowerCase() });
      if (res.success && res.data) {
        updateUser({ username: res.data.username });
        setAccountMessage({ type: 'success', text: 'Account settings saved.' });
      }
    } catch (err) {
      setAccountMessage({
        type: 'error',
        text: extractApiErrorMessage(err, 'Failed to update account.'),
      });
    } finally {
      setSavingAccount(false);
    }
  };

  const handleChangePassword = async () => {
    setPasswordMessage(null);
    if (newPassword.length < 6) {
      setPasswordMessage({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await authServices.changePassword({
        ...(currentPassword ? { currentPassword } : {}),
        newPassword,
      });
      setPasswordMessage({ type: 'success', text: res.message || 'Password updated successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordMessage({
        type: 'error',
        text: extractApiErrorMessage(err, 'Failed to update password.'),
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleRevokeSession = async (id: string) => {
    setRevokingId(id);
    try {
      await authServices.revokeSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
    } finally {
      setRevokingId(null);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await userServices.deleteMe();
      clearAuth();
      router.push('/login');
    } catch {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Account Information */}
      <div className="bg-surface-1/50 backdrop-blur-sm rounded-xl border border-border-subtle overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-lg shrink-0">
              <User className="w-5 h-5 text-brand-accent" />
            </div>
            <h3 className="text-lg font-semibold text-white">Account Information</h3>
          </div>
        </div>
        <div className="p-4 sm:p-6 space-y-4">
          {accountMessage && (
            <div
              className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
                accountMessage.type === 'success'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-red-500/15 text-red-300 border border-red-500/30'
              }`}
            >
              {accountMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{accountMessage.text}</span>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 bg-bg-primary/50 border border-border-subtle rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {usernameStatus.checking && (
                <p className="text-xs text-text-muted mt-1">Checking availability...</p>
              )}
              {!usernameStatus.checking && usernameStatus.available === true && (
                <p className="text-xs text-emerald-400 mt-1">Username is available</p>
              )}
              {!usernameStatus.checking && usernameStatus.available === false && (
                <p className="text-xs text-red-400 mt-1">{usernameStatus.reason || 'Username is unavailable'}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
              <div className="flex items-center gap-2 min-w-0">
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="min-w-0 flex-1 px-4 py-2.5 bg-bg-primary/50 border border-border-subtle rounded-lg text-text-muted cursor-not-allowed truncate"
                />
                {user?.emailVerified ? (
                  <span className="shrink-0 text-xs bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                    Verified
                  </span>
                ) : (
                  <Link
                    href="/verify-email"
                    className="shrink-0 text-xs bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2.5 py-1 rounded-full hover:bg-amber-500/25"
                  >
                    Verify
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Public Profile</label>
            <div className="w-full px-4 py-3 bg-bg-primary/50 border border-border-subtle rounded-lg text-white flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">Visible at /{user?.username}</p>
                <p className="text-xs text-slate-500">
                  {user?.emailVerified
                    ? 'Toggle whether visitors can view your public page'
                    : 'Verify your email before making your profile public'}
                </p>
              </div>
              <button
                type="button"
                disabled={!user?.emailVerified}
                onClick={async () => {
                  const next = !isPublic;
                  setIsPublic(next);
                  try {
                    await userServices.updateSettings({ isPublic: next });
                    setAccountMessage({
                      type: 'success',
                      text: next ? 'Profile is now public.' : 'Profile is now private.',
                    });
                  } catch (err) {
                    setIsPublic(!next);
                    const apiError = err as ApiErrorLike;
                    setAccountMessage({
                      type: 'error',
                      text: apiError.response?.data?.message || 'Failed to update visibility.',
                    });
                  }
                }}
                className={`relative w-12 h-6 rounded-full transition-colors disabled:opacity-40 shrink-0 ${
                  isPublic ? 'bg-brand' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    isPublic ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-slate-300">Weekly Analytics Digest</label>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand/15 text-brand-accent border border-brand/30 font-semibold">
                {weeklyDigestIsPro ? 'PRO' : 'FREE'}
              </span>
            </div>
            <div className="w-full px-4 py-3 bg-bg-primary/50 border border-border-subtle rounded-lg text-white flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">Email summary every Monday</p>
                <p className="text-xs text-slate-500">
                  {!weeklyDigestIsPro || user?.isPremium || (user?.plan && user.plan !== 'free')
                    ? 'Receive views, clicks, top link & top referrers in your inbox'
                    : 'Available on Pro — upgrade to receive weekly email reports'}
                </p>
              </div>
              <button
                type="button"
                disabled={weeklyDigestIsPro && !(user?.isPremium || (user?.plan && user.plan !== 'free'))}
                onClick={async () => {
                  const next = !weeklyDigest;
                  setWeeklyDigest(next);
                  try {
                    await userServices.updateSettings({ weeklyDigest: next });
                    setAccountMessage({
                      type: 'success',
                      text: next ? 'Weekly analytics digest enabled.' : 'Weekly analytics digest paused.',
                    });
                  } catch (err) {
                    setWeeklyDigest(!next);
                    const apiError = err as ApiErrorLike;
                    setAccountMessage({
                      type: 'error',
                      text: apiError.response?.data?.message || 'Failed to update digest preference.',
                    });
                  }
                }}
                className={`relative w-12 h-6 rounded-full transition-colors disabled:opacity-40 shrink-0 ${
                  weeklyDigest ? 'bg-brand' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    weeklyDigest ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-slate-300">Remove Droplink Branding</label>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand/15 text-brand-accent border border-brand/30 font-semibold">
                PRO
              </span>
            </div>
            <div className="w-full px-4 py-3 bg-bg-primary/50 border border-border-subtle rounded-lg text-white flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">Hide &ldquo;Powered by Droplink&rdquo; footer</p>
                <p className="text-xs text-slate-500">
                  {user?.limits?.canRemoveBranding || user?.isPremium || (user?.plan && user.plan !== 'free')
                    ? 'Show a clean, unbranded footer on your public profile page'
                    : 'Available on Pro — upgrade to remove Droplink branding from your page'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Remove Droplink branding"
                disabled={!(user?.limits?.canRemoveBranding || user?.isPremium || (user?.plan && user.plan !== 'free'))}
                onClick={async () => {
                  const next = !hideBranding;
                  setHideBranding(next);
                  try {
                    await userServices.updateSettings({ hideBranding: next });
                    setAccountMessage({
                      type: 'success',
                      text: next
                        ? 'Droplink branding hidden on your public page.'
                        : 'Droplink branding restored on your public page.',
                    });
                  } catch (err) {
                    setHideBranding(!next);
                    setAccountMessage({
                      type: 'error',
                      text: extractApiErrorMessage(err, 'Failed to update branding preference.'),
                    });
                  }
                }}
                className={`relative w-12 h-6 rounded-full transition-colors disabled:opacity-40 shrink-0 ${
                  hideBranding ? 'bg-brand' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    hideBranding ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleSaveAccount}
              disabled={savingAccount || usernameStatus.available === false}
              className="w-full sm:w-auto justify-center px-6 py-2.5 bg-brand hover:bg-brand-hover disabled:opacity-50 text-white font-medium rounded-lg transition-all shadow-lg shadow-blue-900/20 inline-flex items-center gap-2"
            >
              {savingAccount && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Changes
            </button>
          </div>
        </div>
      </div>

      {/* Security */}
      <div className="bg-surface-1/50 backdrop-blur-sm rounded-xl border border-border-subtle overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-lg shrink-0">
              <Lock className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Security</h3>
          </div>
        </div>
        <div className="p-4 sm:p-6 space-y-4">
          {passwordMessage && (
            <div
              className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
                passwordMessage.type === 'success'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-red-500/15 text-red-300 border border-red-500/30'
              }`}
            >
              {passwordMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{passwordMessage.text}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Current Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full px-4 py-2.5 bg-bg-primary/50 border border-border-subtle rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full px-4 py-2.5 bg-bg-primary/50 border border-border-subtle rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full px-4 py-2.5 bg-bg-primary/50 border border-border-subtle rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-slate-300">Remove Droplink Branding</label>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand/15 text-brand-accent border border-brand/30 font-semibold">
                PRO
              </span>
            </div>
            <div className="w-full px-4 py-3 bg-bg-primary/50 border border-border-subtle rounded-lg text-white flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">Hide &ldquo;Powered by Droplink&rdquo; footer</p>
                <p className="text-xs text-slate-500">
                  {user?.limits?.canRemoveBranding || user?.isPremium || (user?.plan && user.plan !== 'free')
                    ? 'Show a clean, unbranded footer on your public profile page'
                    : 'Available on Pro — upgrade to remove Droplink branding from your page'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Remove Droplink branding"
                disabled={!(user?.limits?.canRemoveBranding || user?.isPremium || (user?.plan && user.plan !== 'free'))}
                onClick={async () => {
                  const next = !hideBranding;
                  setHideBranding(next);
                  try {
                    await userServices.updateSettings({ hideBranding: next });
                    setAccountMessage({
                      type: 'success',
                      text: next
                        ? 'Droplink branding hidden on your public page.'
                        : 'Droplink branding restored on your public page.',
                    });
                  } catch (err) {
                    setHideBranding(!next);
                    setAccountMessage({
                      type: 'error',
                      text: extractApiErrorMessage(err, 'Failed to update branding preference.'),
                    });
                  }
                }}
                className={`relative w-12 h-6 rounded-full transition-colors disabled:opacity-40 shrink-0 ${
                  hideBranding ? 'bg-brand' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    hideBranding ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleChangePassword}
              disabled={savingPassword}
              className="w-full sm:w-auto justify-center px-6 py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-medium rounded-lg transition-all shadow-lg shadow-purple-900/20 inline-flex items-center gap-2"
            >
              {savingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Password
            </button>
          </div>
        </div>
      </div>

      {/* Active Sessions */}
      <div className="bg-surface-1/50 backdrop-blur-sm rounded-xl border border-border-subtle overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-lg shrink-0">
              <Monitor className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Active Sessions</h3>
          </div>
        </div>
        <div className="p-4 sm:p-6 space-y-3">
          {loadingSessions ? (
            <p className="text-sm text-text-muted">Loading sessions...</p>
          ) : sessions.length === 0 ? (
            <p className="text-sm text-text-muted">No active sessions found.</p>
          ) : (
            sessions.map((session) => {
              const device = formatSessionDevice(session.userAgent);
              const DeviceIcon = device.isMobile ? Smartphone : Monitor;

              return (
                <div
                  key={session.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-bg-primary/50 rounded-lg border border-border-subtle"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-white/5 text-slate-300 shrink-0">
                      <DeviceIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-white truncate" title={session.userAgent}>
                          {device.label}
                        </p>
                        {session.isCurrent && (
                          <span className="shrink-0 text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-semibold">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {formatSessionIp(session.ip)} · Signed in {formatDateDDMMYYYY(session.createdAt)}
                      </p>
                    </div>
                  </div>
                  {!session.isCurrent && (
                    <button
                      type="button"
                      onClick={() => handleRevokeSession(session.id)}
                      disabled={revokingId === session.id}
                      className="shrink-0 px-3 py-1.5 bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-red-300 text-xs font-medium rounded-lg border border-border-subtle transition"
                    >
                      {revokingId === session.id ? 'Revoking...' : 'Revoke'}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Plan & Subscription */}
      <div className="bg-surface-1/50 backdrop-blur-sm rounded-xl border border-border-subtle overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-lg shrink-0">
              <Crown className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Plan &amp; Subscription</h3>
              <p className="text-xs text-text-muted">Manage your active plan or trial</p>
            </div>
          </div>
        </div>
        <div className="p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-white uppercase">
                  {user?.plan || 'free'} Plan
                </span>
                {Boolean(user?.isPremium || (user?.plan && user.plan !== 'free')) && user?.trialEndsAt && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 font-semibold">
                    FREE TRIAL
                  </span>
                )}
              </div>
              <p className="text-xs text-text-muted mt-1">
                {Boolean(user?.isPremium || (user?.plan && user.plan !== 'free'))
                  ? user?.planExpiresAt
                    ? `Active until ${formatDateDDMMYYYY(user.planExpiresAt)}. You can deactivate anytime.`
                    : 'Active paid plan. You can deactivate anytime.'
                  : user?.trialEndsAt
                    ? 'Your free trial has been used. Choose a paid plan to upgrade.'
                    : 'You are on the Free plan.'}
              </p>
            </div>

            {Boolean(user?.isPremium || (user?.plan && user.plan !== 'free')) ? (
              confirmCancelPlan ? (
                <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmCancelPlan(false)}
                    disabled={cancelingPlan}
                    className="px-3 py-2 bg-white/5 hover:bg-white/10 text-white text-xs sm:text-sm rounded-lg text-center"
                  >
                    Keep Plan
                  </button>
                  <button
                    type="button"
                    disabled={cancelingPlan}
                    onClick={async () => {
                      setCancelingPlan(true);
                      try {
                        const res = await axiosInstance.post('/api/billing/cancel-plan');
                        const data = res.data;
                        if (data?.success && data.data?.user) {
                          setUser(data.data.user);
                          setConfirmCancelPlan(false);
                          addToast(data.message || 'Plan deactivated', 'success');
                        } else {
                          addToast(data?.message || 'Failed to deactivate plan', 'error');
                        }
                      } catch (err) {
                        const apiErr = err as ApiErrorLike;
                        addToast(apiErr.response?.data?.message || 'Failed to deactivate plan', 'error');
                      } finally {
                        setCancelingPlan(false);
                      }
                    }}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap text-center disabled:opacity-50"
                  >
                    {cancelingPlan ? 'Deactivating...' : 'Confirm Deactivate'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmCancelPlan(true)}
                  className="w-full sm:w-auto text-center px-4 py-2 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-sm font-medium rounded-lg transition whitespace-nowrap shrink-0"
                >
                  Deactivate Plan
                </button>
              )
            ) : (
              <Link
                href="/pricing"
                className="w-full sm:w-auto px-4 py-2 bg-brand hover:bg-brand-hover text-white text-sm font-medium rounded-lg transition whitespace-nowrap text-center shrink-0"
              >
                View Plans
              </Link>
            )}
          </div>

          {confirmCancelPlan && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200 leading-relaxed">
              Deactivating immediately switches your account to the Free plan (2 active links, no
              custom gradients). If you are on a free trial, you will not be able to claim the
              free trial offer again.
            </div>
          )}
        </div>
      </div>

      {/* Install App (PWA) - shown when not already installed */}
      {!isInstalled && (
        <div className="bg-surface-1/50 backdrop-blur-sm rounded-xl border border-border-subtle overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-border-subtle">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg shrink-0">
                <Smartphone className="w-5 h-5 text-brand-accent" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Install App</h3>
                <p className="text-xs text-text-muted">
                  Add Droplink to your home screen or desktop for faster access
                </p>
              </div>
            </div>
          </div>
          <div className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white">Droplink Web App</p>
                <p className="text-xs text-text-muted mt-1">
                  {deferredPrompt
                    ? 'Install Droplink as a standalone app on this device.'
                    : isIos
                      ? 'In Safari, tap the Share button and choose "Add to Home Screen".'
                      : 'Use your browser address bar or menu ("Install Droplink") if no prompt appears.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleInstallApp}
                disabled={installingApp}
                className="w-full sm:w-auto px-4 py-2 bg-brand hover:bg-brand-hover text-white text-sm font-medium rounded-lg transition inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                {installingApp ? 'Installing...' : 'Install Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Data & Privacy Export (GDPR) */}
      <div className="bg-surface-1/50 backdrop-blur-sm rounded-xl border border-border-subtle overflow-hidden">
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-white mb-1">Export Your Data</p>
            <p className="text-xs text-text-muted">
              Download a JSON copy of your profile, links, active sessions, and support tickets.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              window.location.href = '/api/me/export';
            }}
            className="w-full sm:w-auto px-4 py-2 bg-white/5 hover:bg-white/10 border border-border-subtle text-white text-sm font-medium rounded-lg transition inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            Download JSON
          </button>
        </div>
      </div>

      {/* Sign Out / Logout */}
      <div className="bg-surface-1/50 backdrop-blur-sm rounded-xl border border-border-subtle overflow-hidden">
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-white mb-1">Sign Out</p>
            <p className="text-xs text-text-muted">
              End your current session on this device.
            </p>
          </div>
          {confirmLogout ? (
            <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto shrink-0">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                disabled={loggingOut}
                className="px-3 py-2 bg-white/5 hover:bg-white/10 text-white text-sm rounded-lg text-center"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loggingOut}
                onClick={async () => {
                  setLoggingOut(true);
                  await authServices.logout();
                  router.push('/login');
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg whitespace-nowrap text-center inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <LogOut className="w-4 h-4" />
                {loggingOut ? 'Signing out...' : 'Confirm Logout'}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              className="w-full sm:w-auto px-4 py-2 bg-white/5 hover:bg-red-500/15 hover:text-red-300 border border-border-subtle hover:border-red-500/30 text-white text-sm font-medium rounded-lg transition inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          )}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-500/5 backdrop-blur-sm rounded-xl border border-red-500/20 overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-red-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-500/10 rounded-lg shrink-0">
              <Trash2 className="w-5 h-5 text-red-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Danger Zone</h3>
          </div>
        </div>
        <div className="p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-white mb-1">Delete Account</p>
              <p className="text-xs text-text-muted">
                Once you delete your account, your profile is hidden and all sessions are revoked.
              </p>
            </div>
            {confirmDelete ? (
              <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleting}
                  className="px-3 py-2 bg-white/5 hover:bg-white/10 text-white text-sm rounded-lg text-center"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg whitespace-nowrap text-center"
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full sm:w-auto text-center px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition-all whitespace-nowrap shrink-0"
              >
                Delete Account
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
