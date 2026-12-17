import React, { useState, useEffect, useCallback } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { CheckSquare, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import useAuth from '../hooks/useAuth.js';

/**
 * Login page — TaskFlow Authentication UI.
 *
 * Features:
 *   - Modern SaaS-style centered authentication card
 *   - TaskFlow branding with tagline and description
 *   - Email / Password form with show/hide toggle and POST /api/auth/login integration
 *   - Official Google Sign-In via Google Identity Services (GSI)
 *   - "Don't have an account? Create account" navigation link
 */
const Login = () => {
  const { isAuthenticated, loading, login, loginWithEmail, error, clearError } = useAuth();

  // ── Form State ─────────────────────────────────────────────────────────────
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [submitError, setSubmitError] = useState(null);

  // ── Google Auth Callback ───────────────────────────────────────────────────
  const handleCredentialResponse = useCallback(
    async (response) => {
      clearError();
      setSubmitError(null);
      await login(response.credential);
    },
    [login, clearError]
  );

  // ── Google Identity Services Initialization ────────────────────────────────
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      console.error(
        '[TaskFlow] VITE_GOOGLE_CLIENT_ID is not set. Add it to your .env file.'
      );
      return;
    }

    const initGoogle = () => {
      window.google?.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      const buttonContainer = document.getElementById('google-signin-button');
      if (buttonContainer) {
        window.google?.accounts.id.renderButton(buttonContainer, {
          theme: 'outline',
          size: 'large',
          shape: 'rectangular',
          text: 'continue_with',
          width: 350,
        });
      }
    };

    if (window.google?.accounts) {
      initGoogle();
      return;
    }

    const existingScript = document.getElementById('google-gsi-script');
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'google-gsi-script';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initGoogle;
      document.head.appendChild(script);
    } else {
      existingScript.addEventListener('load', initGoogle);
    }
  }, [handleCredentialResponse]);

  // ── Validation & Submission ────────────────────────────────────────────────
  const validateForm = () => {
    const nextErrors = { email: '', password: '' };
    let isValid = true;

    if (!email.trim()) {
      nextErrors.email = 'Please enter your email or login ID.';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
      isValid = false;
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.';
      isValid = false;
    }

    setErrors(nextErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    clearError();

    if (!validateForm()) return;

    setIsSubmitting(true);

    const result = await loginWithEmail(email.trim(), password);

    if (!result.success) {
      setSubmitError(result.message);
      setIsSubmitting(false);
    }
  };

  // Redirect authenticated users away from login
  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <main
      className="min-h-screen flex items-center justify-center px-4 py-10 relative overflow-hidden"
      style={{
        background:
          'linear-gradient(135deg, #f0f4ff 0%, #faf5ff 50%, #f0fdf4 100%)',
      }}
    >
      {/* Decorative ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-35 blur-3xl"
          style={{ background: 'radial-gradient(circle, #a5b4fc, transparent)' }}
        />
        <div
          className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, #86efac, transparent)' }}
        />
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.035]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="dot-pattern"
              x="0"
              y="0"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1.5" fill="#6366f1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dot-pattern)" />
        </svg>
      </div>

      {/* Centered Authentication Card */}
      <div className="relative z-10 w-full max-w-[420px]">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xl shadow-slate-200/60 overflow-hidden">

          {/* Card Header & Brand */}
          <div className="px-8 pt-8 pb-5 text-center">
            {/* Logo */}
            <div className="flex items-center justify-center mb-3">
              <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-indigo-600 shadow-md shadow-indigo-200 transition-transform duration-200 hover:scale-105">
                <CheckSquare size={22} className="text-white" strokeWidth={2.5} />
              </div>
            </div>

            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              TaskFlow
            </h1>
            <p className="text-sm font-medium text-indigo-600 mt-1">
              Simplify your tasks. Amplify your productivity.
            </p>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Organize your work, stay focused, and turn your plans into progress.
            </p>
          </div>

          {/* Card Body & Login Form */}
          <div className="px-8 py-5">
            {/* Error Banner */}
            {(submitError || error) && (
              <div
                className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 text-center"
                role="alert"
                aria-live="polite"
              >
                {submitError || error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Email / Login ID */}
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Email / Login ID
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    if (submitError) setSubmitError(null);
                  }}
                  placeholder="Enter your email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  className={`w-full px-3.5 py-2.5 text-sm rounded-xl border transition-all duration-150 outline-none
                    placeholder:text-slate-400 text-slate-900 bg-white
                    hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50
                    ${errors.email ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-100' : 'border-slate-200'}`}
                />
                {errors.email && (
                  <p id="email-error" className="text-xs text-red-600 mt-1 font-medium" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password with Show/Hide Toggle */}
              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                      if (submitError) setSubmitError(null);
                    }}
                    placeholder="Enter your password"
                    aria-invalid={!!errors.password}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                    className={`w-full pl-3.5 pr-11 py-2.5 text-sm rounded-xl border transition-all duration-150 outline-none
                      placeholder:text-slate-400 text-slate-900 bg-white
                      hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50
                      ${errors.password ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-100' : 'border-slate-200'}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-md transition-colors focus-visible:outline-indigo-500"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <p id="password-error" className="text-xs text-red-600 mt-1 font-medium" role="alert">
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Sign In Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="w-full mt-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-semibold rounded-xl shadow-sm shadow-indigo-200 transition-all duration-150 flex items-center justify-center gap-2 focus-visible:outline-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Signing in…</span>
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-slate-200" />
              </div>
              <span className="relative bg-white px-3 text-xs font-medium text-slate-400 uppercase tracking-wider">
                or
              </span>
            </div>

            {/* Google Identity Services Button Container */}
            <div className="flex justify-center min-h-[44px]">
              <div
                id="google-signin-button"
                className="flex justify-center w-full"
                aria-label="Continue with Google"
              />
            </div>

            {/* Create Account Link */}
            <div className="mt-6 text-center text-xs text-slate-500">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline transition-colors"
              >
                Create account
              </Link>
            </div>
          </div>

          {/* Card Footer */}
          <div className="px-8 py-4 bg-slate-50/70 border-t border-slate-100 text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck size={14} className="text-slate-400" />
              <span>Secure authentication powered by TaskFlow</span>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
};

export default Login;
