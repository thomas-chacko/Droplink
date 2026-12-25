'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Eye,
  History,
  Loader2,
  Mail,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import axiosInstance from '@/axios/config';
import {
  ADMIN_EMAIL_PRESETS,
  interpolateEmailVars,
  resolveEmailCtaUrl,
  type AdminEmailAudience,
  type AdminEmailPreset,
} from '@/lib/admin-emails';
import { extractApiErrorMessage } from '@/lib/api-error';
import { formatDateTimeDDMMYYYY } from '@/lib/date';
import { useToastStore } from '@/store/useToastStore';

type AudienceCounts = Record<Exclude<AdminEmailAudience, 'single'>, number>;

interface EmailHistoryRow {
  _id: string;
  createdAt: string;
  after?: {
    templateId?: string;
    audience?: string;
    singleTarget?: string;
    subject?: string;
    sent?: number;
    failed?: number;
  };
}

const AUDIENCE_OPTIONS: Array<{
  value: AdminEmailAudience;
  label: string;
  hint: string;
}> = [
  { value: 'single', label: 'Single User', hint: 'Send to one @username or email' },
  { value: 'inactive_7d', label: 'Inactive (7+ days)', hint: 'No login in last 7 days' },
  { value: 'inactive_14d', label: 'Inactive (14+ days)', hint: 'No login in last 14 days' },
  { value: 'inactive_30d', label: 'Inactive (30+ days)', hint: 'No login in last 30 days' },
  { value: 'zero_links', label: '0 Links Created', hint: 'Signed up with no links yet' },
  { value: 'free_plan', label: 'Free Plan Users', hint: 'Active users on Free tier' },
  { value: 'pro_plan', label: 'Pro / Paid Users', hint: 'Active users on Pro tier' },
  { value: 'unverified_email', label: 'Unverified Email', hint: 'Email not verified yet' },
  { value: 'all_active', label: 'All Active Users', hint: 'Every non-blocked active user' },
];

function AdminEmailsStudio() {
  const searchParams = useSearchParams();
  const initialTo = searchParams.get('to') || '';
  const initialPresetId = searchParams.get('preset') || '';
  const { addToast } = useToastStore();

  const defaultPreset =
    ADMIN_EMAIL_PRESETS.find((p) => p.id === initialPresetId) || ADMIN_EMAIL_PRESETS[0];
  const [selectedPresetId, setSelectedPresetId] = useState(defaultPreset.id);
  const [audience, setAudience] = useState<AdminEmailAudience>(
    initialTo ? 'single' : defaultPreset.suggestedAudience
  );
  const [singleTarget, setSingleTarget] = useState(initialTo);

  const [subject, setSubject] = useState(defaultPreset.subject);
  const [heading, setHeading] = useState(defaultPreset.heading);
  const [body, setBody] = useState(defaultPreset.body);
  const [ctaLabel, setCtaLabel] = useState(defaultPreset.ctaLabel);
  const [ctaUrl, setCtaUrl] = useState(defaultPreset.ctaUrl);

  const [counts, setCounts] = useState<AudienceCounts>({
    all_active: 0,
    inactive_7d: 0,
    inactive_14d: 0,
    inactive_30d: 0,
    zero_links: 0,
    free_plan: 0,
    pro_plan: 0,
    unverified_email: 0,
  });
  const [history, setHistory] = useState<EmailHistoryRow[]>([]);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [sendingTest, setSendingTest] = useState(false);
  const [sendingCampaign, setSendingCampaign] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchMeta = async () => {
      try {
        const res = await axiosInstance.get('/api/admin/emails');
        if (active && res.data?.success && res.data.data) {
          if (res.data.data.counts) setCounts(res.data.data.counts);
          if (res.data.data.history) setHistory(res.data.data.history);
        }
      } catch (err) {
        if (active) addToast(extractApiErrorMessage(err, 'Failed to load email studio'), 'error');
      } finally {
        if (active) setLoadingMeta(false);
      }
    };
    fetchMeta();
    return () => {
      active = false;
    };
  }, [addToast]);

  const handleSelectPreset = (preset: AdminEmailPreset) => {
    setSelectedPresetId(preset.id);
    setSubject(preset.subject);
    setHeading(preset.heading);
    setBody(preset.body);
    setCtaLabel(preset.ctaLabel);
    setCtaUrl(preset.ctaUrl);
    if (!initialTo) {
      setAudience(preset.suggestedAudience);
    }
  };

  const targetCount = audience === 'single' ? (singleTarget.trim() ? 1 : 0) : counts[audience] ?? 0;

  const previewUser = useMemo(
    () => ({
      username: singleTarget.trim().replace(/^@/, '') || 'thomas',
      name: singleTarget.trim().replace(/^@/, '') || 'Thomas',
    }),
    [singleTarget]
  );

  const previewSubject = interpolateEmailVars(subject, previewUser);
  const previewHeading = interpolateEmailVars(heading, previewUser);
  const previewBody = interpolateEmailVars(body, previewUser);
  const previewCtaLabel = interpolateEmailVars(ctaLabel, previewUser);
  const previewCtaHref = resolveEmailCtaUrl(
    ctaUrl,
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3333'
  );

  const handleSend = async (mode: 'test' | 'send') => {
    if (!subject.trim() || !heading.trim() || !body.trim()) {
      addToast('Subject, heading, and message body are required', 'error');
      return;
    }
    if (mode === 'send' && audience === 'single' && !singleTarget.trim()) {
      addToast('Please enter a target email or @username', 'error');
      return;
    }
    if (mode === 'send' && audience !== 'single') {
      if (targetCount === 0) {
        addToast('No users match this audience segment', 'error');
        return;
      }
      const confirmed = window.confirm(
        `Send "${previewSubject}" to ${targetCount} matching user${targetCount === 1 ? '' : 's'}?`
      );
      if (!confirmed) return;
    }

    if (mode === 'test') setSendingTest(true);
    else setSendingCampaign(true);

    try {
      const res = await axiosInstance.post('/api/admin/emails/send', {
        mode,
        audience,
        singleTarget: audience === 'single' ? singleTarget.trim() : undefined,
        templateId: selectedPresetId,
        subject: subject.trim(),
        heading: heading.trim(),
        body: body.trim(),
        ctaLabel: ctaLabel.trim() || undefined,
        ctaUrl: ctaUrl.trim() || undefined,
      });

      if (res.data?.success) {
        addToast(res.data.message || 'Email sent', 'success');
        if (mode === 'send') {
          const refresh = await axiosInstance.get('/api/admin/emails');
          if (refresh.data?.success && refresh.data.data?.history) {
            setHistory(refresh.data.data.history);
          }
        }
      }
    } catch (err) {
      addToast(extractApiErrorMessage(err, 'Failed to send email'), 'error');
    } finally {
      setSendingTest(false);
      setSendingCampaign(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Mail className="w-6 h-6 text-brand-accent" />
          Email Studio
        </h1>
        <p className="text-sm text-text-muted">
          Choose an editable template or write a custom email to welcome, re-engage, or update users
        </p>
      </div>

      {/* 1. Editable Template Presets */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          1. Choose Template (All fields are editable)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ADMIN_EMAIL_PRESETS.map((preset) => {
            const active = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`text-left p-3.5 rounded-xl border transition ${
                  active
                    ? 'bg-brand/15 border-brand text-white'
                    : 'bg-surface-1/60 border-border-subtle text-slate-200 hover:bg-surface-1'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{preset.label}</span>
                  {active && <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0" />}
                </div>
                <p className="text-xs text-text-muted mt-1 line-clamp-2">{preset.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-6 items-start w-full">
        {/* Left: Audience + Editor */}
        <div className="w-full xl:flex-1 min-w-0 space-y-5">
          {/* 2. Audience */}
          <div className="bg-surface-1/60 border border-border-subtle rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-brand-accent" />
                2. Target Audience
              </h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 font-medium">
                {loadingMeta ? 'Counting...' : `${targetCount} recipient${targetCount === 1 ? '' : 's'}`}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-text-muted mb-1">Recipient Segment</label>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as AdminEmailAudience)}
                  className="w-full px-3 py-2.5 bg-bg-primary border border-border-subtle rounded-xl text-sm text-white outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {AUDIENCE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-slate-900">
                      {opt.label}
                      {opt.value !== 'single' ? ` (${counts[opt.value] ?? 0})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {audience === 'single' ? (
                <div>
                  <label className="block text-xs text-text-muted mb-1">User Email or @username</label>
                  <input
                    type="text"
                    placeholder="e.g. @thomas or user@example.com"
                    value={singleTarget}
                    onChange={(e) => setSingleTarget(e.target.value)}
                    className="w-full px-3 py-2.5 bg-bg-primary border border-border-subtle rounded-xl text-sm text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ) : (
                <div className="flex items-end">
                  <p className="text-xs text-text-muted pb-2">
                    {AUDIENCE_OPTIONS.find((o) => o.value === audience)?.hint} (up to 150 per batch)
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* 3. Editable Email Content */}
          <div className="bg-surface-1/60 border border-border-subtle rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-accent" />
                3. Customize Email
              </h2>
              <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                <span>Variables:</span>
                <button
                  type="button"
                  onClick={() => setBody((prev) => `${prev}{{name}}`)}
                  className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-200 font-mono"
                >
                  {'{{name}}'}
                </button>
                <button
                  type="button"
                  onClick={() => setBody((prev) => `${prev}@{{username}}`)}
                  className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-200 font-mono"
                >
                  {'{{username}}'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs text-text-muted mb-1">Email Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email subject line"
                className="w-full px-3 py-2.5 bg-bg-primary border border-border-subtle rounded-xl text-sm text-white outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs text-text-muted mb-1">Heading</label>
              <input
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                placeholder="Main email heading"
                className="w-full px-3 py-2.5 bg-bg-primary border border-border-subtle rounded-xl text-sm text-white outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs text-text-muted mb-1">Message Body</label>
              <textarea
                rows={7}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your email message..."
                className="w-full px-3 py-2.5 bg-bg-primary border border-border-subtle rounded-xl text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-text-muted mb-1">Button Label (optional)</label>
                <input
                  type="text"
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  placeholder="e.g. Open Dashboard"
                  className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-xl text-sm text-white outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Button URL (optional)</label>
                <input
                  type="text"
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                  placeholder="/dashboard or https://..."
                  className="w-full px-3 py-2 bg-bg-primary border border-border-subtle rounded-xl text-sm text-white outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-border-subtle">
              <button
                type="button"
                disabled={sendingTest || sendingCampaign}
                onClick={() => handleSend('test')}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-border-subtle text-sm font-medium text-white inline-flex items-center gap-2 disabled:opacity-50"
              >
                {sendingTest ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                Send Test to Me
              </button>
              <button
                type="button"
                disabled={sendingTest || sendingCampaign || targetCount === 0}
                onClick={() => handleSend('send')}
                className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-text-on-brand text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50"
              >
                {sendingCampaign ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Send to {targetCount} User{targetCount === 1 ? '' : 's'}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Live Light-Theme Preview + Send History */}
        <div className="w-full xl:w-[440px] xl:shrink-0 min-w-0 space-y-5">
          <div className="bg-surface-1/60 border border-border-subtle rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Eye className="w-4 h-4 text-brand-accent" />
                Live Email Preview
              </h2>
              <span className="text-[11px] text-text-muted">Light theme</span>
            </div>

            <div className="text-xs text-text-muted bg-bg-primary/60 border border-border-subtle rounded-lg px-3 py-2">
              <span className="text-slate-400">Subject: </span>
              <span className="text-white font-medium">{previewSubject || '(No subject)'}</span>
            </div>

            <div className="bg-white text-slate-900 rounded-xl p-6 border border-slate-200 shadow-sm space-y-3">
              <div className="pb-3 mb-1 border-b border-slate-100">
                <span className="text-sm font-bold tracking-tight text-slate-900">Droplink</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{previewHeading || '(No heading)'}</h3>
              <div className="space-y-2.5 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {previewBody || '(No message body)'}
              </div>
              {previewCtaLabel && previewCtaHref && (
                <div className="pt-2">
                  <span className="inline-block px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold">
                    {previewCtaLabel}
                  </span>
                </div>
              )}
              <p className="pt-4 mt-4 border-t border-slate-100 text-xs text-slate-500">
                Droplink · Simple Link-in-Bio
              </p>
            </div>
          </div>

          {/* Recent Send History */}
          <div className="bg-surface-1/60 border border-border-subtle rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <History className="w-4 h-4 text-brand-accent" />
              Recent Campaigns
            </h2>
            {history.length === 0 ? (
              <p className="text-xs text-text-muted">No admin emails sent yet.</p>
            ) : (
              <div className="divide-y divide-white/5 max-h-64 overflow-y-auto">
                {history.map((item) => (
                  <div key={item._id} className="py-2.5 text-xs space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-white truncate">
                        {item.after?.subject || 'Admin Email'}
                      </span>
                      <span className="text-emerald-300 shrink-0">
                        {item.after?.sent ?? 0} sent
                        {(item.after?.failed ?? 0) > 0 ? `, ${item.after?.failed} failed` : ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-text-muted">
                      <span>
                        {item.after?.singleTarget
                          ? `To: ${item.after.singleTarget}`
                          : `Audience: ${item.after?.audience || 'custom'}`}
                      </span>
                      <span>{formatDateTimeDDMMYYYY(item.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminEmailsPage() {
  return (
    <Suspense fallback={<div className="text-text-muted">Loading Email Studio...</div>}>
      <AdminEmailsStudio />
    </Suspense>
  );
}
