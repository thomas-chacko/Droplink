'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, MailCheck, RefreshCw } from 'lucide-react';
import RequireAuth from '@/components/RequireAuth';
import { authServices } from '@/services/authServices';
import { useAuthStore } from '@/store/useAuthStore';
import type { ApiErrorLike } from '@/types/api-error';

export default function VerifyEmailPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (user?.emailVerified) {
      router.replace('/dashboard');
    }
  }, [user?.emailVerified, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const trimmed = code.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setError('Please enter the 6-digit code sent to your email.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await authServices.verifyEmail(trimmed);
      if (res.success) {
        setMessage('Email verified! Redirecting to dashboard...');
        setTimeout(() => router.push('/dashboard'), 1000);
      } else {
        setError(res.message || 'Verification failed');
      }
    } catch (err) {
      const apiError = err as ApiErrorLike;
      setError(apiError.response?.data?.message || 'Verification failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setMessage('');
    setIsResending(true);

    try {
      const res = await authServices.resendVerification();
      setMessage(res.message || 'A new verification code has been sent.');
    } catch (err) {
      const apiError = err as ApiErrorLike;
      setError(apiError.response?.data?.message || 'Could not resend verification code.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <RequireAuth>
      <div className="min-h-screen bg-bg-primary text-text-primary flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-surface-1 border border-border-subtle rounded-2xl p-8 shadow-2xl">
          <div className="w-14 h-14 bg-brand/15 border border-brand/30 rounded-2xl flex items-center justify-center mb-6">
            <MailCheck className="w-7 h-7 text-brand-accent" />
          </div>

          <h1 className="text-3xl font-bold text-text-primary mb-2">Verify your email</h1>
          <p className="text-text-muted text-sm mb-6">
            We sent a 6-digit code to{' '}
            <span className="font-semibold text-text-primary">{user?.email || 'your email'}</span>. Enter it
            below to publish your public Droplink page.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 p-3.5 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {message && (
              <div className="flex items-center gap-2 p-3.5 bg-emerald-500/20 border border-emerald-500/50 rounded-xl text-emerald-200 text-sm">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{message}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                6-digit verification code
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setError('');
                }}
                placeholder="123456"
                className="w-full px-4 py-3.5 bg-surface-2 border border-border-subtle rounded-xl text-center text-2xl font-mono tracking-[0.5em] text-text-primary placeholder:text-text-muted/60 focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition"
                required
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-brand text-text-on-brand font-bold rounded-xl hover:bg-brand-hover transition shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify Email'
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="text-brand-accent hover:text-text-primary font-medium inline-flex items-center gap-1.5 disabled:opacity-50 transition"
            >
              <RefreshCw className={`w-4 h-4 ${isResending ? 'animate-spin' : ''}`} />
              {isResending ? 'Sending...' : 'Resend code'}
            </button>

            <Link href="/dashboard" className="text-text-muted hover:text-text-primary transition">
              Skip for now
            </Link>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
