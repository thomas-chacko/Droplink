'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, AlertCircle, Loader2, CheckCircle } from 'lucide-react';
import { FormEvent, useState } from 'react';
import Image from 'next/image';
import { authServices } from '@/services/authServices';
import type { ApiErrorLike } from '@/types/api-error';

export default function SignupPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({
    username: '',
    email: '',
    password: ''
  });

  const validateForm = () => {
    const errors = {
      username: '',
      email: '',
      password: ''
    };
    let isValid = true;

    // Username validation
    if (username.length < 3 || username.length > 30) {
      errors.username = 'Username must be 3-30 characters';
      isValid = false;
    } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      errors.username = 'Username can only contain letters, numbers, and underscores';
      isValid = false;
    }

    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address';
      isValid = false;
    }

    // Password validation
    if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    // Client-side validation
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const data = await authServices.signup({ username, email, password });

      if (data.success && data.user) {
        // Save auth data using service
        authServices.saveAuthData(data.user);

        // Redirect to email verification
        router.push('/verify-email');
      } else {
        setError(data.message || 'Signup failed. Please try again.');
        setIsLoading(false);
      }
    } catch (err) {
      // Handle axios error response
      const apiError = err as ApiErrorLike;
      const errorMessage = apiError.response?.data?.message || apiError.message || 'An unexpected error occurred. Please try again.';
      setError(errorMessage);
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-bg-primary text-text-primary flex">
      <div className="flex flex-col lg:flex-row w-full h-full">
        {/* Left Side - Form */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12 overflow-y-auto">
          <div className="w-full max-w-md">
            {/* Logo */}
            {/* <Link href="/" className="flex items-center gap-2 mb-8">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <Link2 className="w-6 h-6 text-gray-900" />
              </div>
              <span className="text-2xl font-bold text-white">Droplink</span>
            </Link> */}

            {/* Signup Form */}
            <div>
              <h1 className="text-4xl font-bold text-text-primary mb-2">Create account</h1>
              <p className="text-text-muted mb-8">Start sharing your links today</p>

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
                {/* Error Message */}
                {error && (
                  <div className="flex items-center gap-2 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p className="text-sm">{error}</p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Username
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-accent" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        setError('');
                        setValidationErrors({ ...validationErrors, username: '' });
                      }}
                      className={`w-full pl-10 pr-4 py-3 bg-surface-1 border ${validationErrors.username ? 'border-red-500' : 'border-border-subtle'
                        } rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition text-text-primary placeholder:text-text-muted/60`}
                      placeholder="johndoe"
                      required
                      disabled={isLoading}
                    />
                  </div>
                  {validationErrors.username && (
                    <p className="mt-1 text-sm text-red-300 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {validationErrors.username}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-accent" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError('');
                        setValidationErrors({ ...validationErrors, email: '' });
                      }}
                      className={`w-full pl-10 pr-4 py-3 bg-surface-1 border ${validationErrors.email ? 'border-red-500' : 'border-border-subtle'
                        } rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition text-text-primary placeholder:text-text-muted/60`}
                      placeholder="you@example.com"
                      required
                      disabled={isLoading}
                    />
                  </div>
                  {validationErrors.email && (
                    <p className="mt-1 text-sm text-red-300 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {validationErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-accent" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError('');
                        setValidationErrors({ ...validationErrors, password: '' });
                      }}
                      className={`w-full pl-10 pr-4 py-3 bg-surface-1 border ${validationErrors.password ? 'border-red-500' : 'border-border-subtle'
                        } rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition text-text-primary placeholder:text-text-muted/60`}
                      placeholder="••••••••"
                      required
                      disabled={isLoading}
                    />
                  </div>
                  {validationErrors.password && (
                    <p className="mt-1 text-sm text-red-300 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {validationErrors.password}
                    </p>
                  )}
                  {!validationErrors.password && password.length > 0 && password.length >= 6 && (
                    <p className="mt-1 text-sm text-green-300 flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      Password strength: Good
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-brand text-text-on-brand font-bold rounded-xl hover:bg-brand-hover transition shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </form>

              <p className="text-center text-text-muted mt-6">
                Already have an account?{' '}
                <Link href="/login" className="text-brand-accent font-semibold hover:text-text-primary transition">
                  Login
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Right Side - Image */}
        <div className="hidden lg:block flex-1 relative bg-surface-1">
          <Image
            src="/images/signup.png"
            alt="Signup illustration"
            fill
            className="object-cover"
            priority
          />
        </div>
      </div>
    </div>
  );
}
