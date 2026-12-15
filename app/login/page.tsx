'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { FormEvent, Suspense, useState } from 'react';
import Image from 'next/image';
import { authServices } from '@/services/authServices';
import type { ApiErrorLike } from '@/types/api-error';

const OAUTH_ERRORS: Record<string, string> = {
  google_not_configured: 'Google sign-in is not configured on this server.',
  google_disabled: 'Google sign-in is currently disabled by the administrator.',
  signups_disabled: 'New registrations are temporarily disabled.',
  oauth_failed: 'Google sign-in failed. Please try again.',
  oauth_unverified_email: 'Your Google email address must be verified.',
  account_blocked: 'Your account is not allowed to access this service.',
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthErrorCode = searchParams.get('error');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(oauthErrorCode ? OAUTH_ERRORS[oauthErrorCode] || 'Authentication failed.' : '');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const data = await authServices.login({ email, password });

      if (data.success && data.user) {
        authServices.saveAuthData(data.user);
        router.push('/dashboard');
      } else {
        setError(data.message || 'Login failed. Please try again.');
        setIsLoading(false);
      }
    } catch (err) {
      const apiError = err as ApiErrorLike;
      const errorMessage = apiError.response?.data?.message || apiError.message || 'An unexpected error occurred. Please try again.';
      setError(errorMessage);
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div>
        <h1 className="text-4xl font-bold text-text-primary mb-2">Welcome back</h1>
        <p className="text-text-muted mb-8">Login to manage your links</p>

        {/* Google Sign In */}
        <button
          type="button"
          onClick={() => {
            window.location.href = '/api/auth/google';
          }}
          className="w-full py-3 bg-text-on-brand text-bg-primary font-semibold rounded-xl hover:bg-text-primary transition shadow-lg hover:shadow-xl flex items-center justify-center gap-3 mb-6"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Continue with Google
        </button>

        {/* Divider */}
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border-subtle"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-bg-primary text-text-muted">Or continue with email</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p className="text-sm">{error}</p>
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
                className="w-full pl-10 pr-4 py-3 bg-surface-1 border border-border-subtle rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition text-text-primary placeholder:text-text-muted/60"
                placeholder="you@example.com"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-text-primary">Password</label>
              <Link href="/forgot-password" className="text-xs text-brand-accent hover:text-text-primary transition">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-accent" />
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                className="w-full pl-10 pr-4 py-3 bg-surface-1 border border-border-subtle rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition text-text-primary placeholder:text-text-muted/60"
                placeholder="••••••••"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-brand text-text-on-brand font-bold rounded-xl hover:bg-brand-hover transition shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Logging in...
              </>
            ) : (
              'Login'
            )}
          </button>
        </form>

        <p className="text-center text-text-muted mt-6">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="text-brand-accent font-semibold hover:text-text-primary transition">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="h-screen overflow-hidden bg-bg-primary text-text-primary flex">
      <div className="flex flex-col lg:flex-row w-full h-full">
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12 overflow-y-auto">
          <Suspense fallback={<div className="text-text-muted">Loading...</div>}>
            <LoginForm />
          </Suspense>
        </div>

        <div className="hidden lg:block flex-1 relative bg-surface-1">
          <Image
            src="/images/login.png"
            alt="Login illustration"
            fill
            className="object-cover"
            priority
          />
        </div>
      </div>
    </div>
  );
}
