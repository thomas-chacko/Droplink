'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { authServices } from '@/services/authServices';
import type { ApiErrorLike } from '@/types/api-error';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await authServices.forgotPassword(email);
      setSubmittedMessage(
        res.message || 'If an account with that email exists, a password reset link has been sent.'
      );
    } catch (err) {
      const apiError = err as ApiErrorLike;
      setError(apiError.response?.data?.message || 'Unable to process request. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-surface-1 border border-border-subtle rounded-2xl p-8 shadow-2xl">
        <h1 className="text-3xl font-bold text-text-primary mb-2">Forgot password</h1>
        <p className="text-text-muted text-sm mb-6">
          Enter your account email and we&apos;ll send you a link to reset your password.
        </p>

        {submittedMessage ? (
          <div className="space-y-6">
            <div className="flex items-start gap-3 p-4 bg-emerald-500/20 border border-emerald-500/50 rounded-xl text-emerald-200 text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <p>{submittedMessage}</p>
            </div>
            <Link
              href="/login"
              className="w-full py-3 bg-brand text-text-on-brand font-bold rounded-xl hover:bg-brand-hover transition flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 p-3.5 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-accent" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 bg-surface-2 border border-border-subtle rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition text-text-primary placeholder:text-text-muted/60"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-brand text-text-on-brand font-bold rounded-xl hover:bg-brand-hover transition shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Sending link...
                </>
              ) : (
                'Send reset link'
              )}
            </button>

            <div className="text-center pt-2">
              <Link href="/login" className="text-sm text-text-muted hover:text-text-primary inline-flex items-center gap-1.5 transition">
                <ArrowLeft className="w-4 h-4" />
                Back to login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
