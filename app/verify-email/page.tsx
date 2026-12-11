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
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 shadow-2xl">
          <div className="w-14 h-14 bg-yellow-400/20 border border-yellow-400/40 rounded-2xl flex items-center justify-center mb-6">
            <MailCheck className="w-7 h-7 text-yellow-400" />
          </div>

          <h1 className="text-3xl font-bold text-white mb-2">Verify your email</h1>
          <p className="text-blue-200 text-sm mb-6">
            We sent a 6-digit code to{' '}
            <span className="font-semibold text-white">{user?.email || 'your email'}</span>. Enter it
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
              <label className="block text-sm font-medium text-white mb-2">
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
                className="w-full px-4 py-3.5 bg-white/10 border border-white/20 rounded-xl text-center text-2xl font-mono tracking-[0.5em] text-white placeholder-blue-300/60 focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition"
                required
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-yellow-400 text-gray-900 font-bold rounded-xl hover:bg-yellow-300 transition shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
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
              className="text-yellow-400 hover:text-yellow-300 font-medium inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isResending ? 'animate-spin' : ''}`} />
              {isResending ? 'Sending...' : 'Resend code'}
            </button>

            <Link href="/dashboard" className="text-blue-200 hover:text-white transition">
              Skip for now
            </Link>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
