import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle, Check } from 'lucide-react';
import { Input, Button } from '@/components/ui';
import { loginWithEmailPassword, loginWithGoogle, getAuthErrorMessage } from '@/features/auth';
import { getSafeRedirectPath } from '@/app/routes/routingUtils';

const ACCOUNT_CAPABILITIES = [
  'Save and compare up to 3 inspected PG accommodations side by side',
  'Publish a roommate profile and view compatibility matches',
  'File maintenance or lease complaints with timestamped SLA tracking',
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = getSafeRedirectPath(location.state);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please fill in both email and password.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      await loginWithEmailPassword({ email, pass: password });
      navigate(redirectPath, { replace: true });
    } catch (err: unknown) {
      setError(getAuthErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsGoogleLoading(true);

    try {
      await loginWithGoogle();
      navigate(redirectPath, { replace: true });
    } catch (err: unknown) {
      setError(getAuthErrorMessage(err));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-5xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full grid-cols-1 gap-10 md:grid-cols-12 md:items-start">
        {/* Left: Product context & lease-desk checklist */}
        <div className="md:col-span-5 md:pt-2">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-indigo-600">
            PG-VERIF ACCOUNT
          </p>
          <h1 className="mt-2 text-balance text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Sign in to your housing ledger
          </h1>
          <p className="mt-3 text-pretty text-sm leading-relaxed text-slate-600">
            Pick up where you left off across saved accommodations, flatmate profiles, and support tickets.
          </p>

          <ul className="mt-8 space-y-3 border-t border-slate-200 pt-6">
            {ACCOUNT_CAPABILITIES.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Flat ruled form directly on the surface */}
        <div className="md:col-span-7 md:border-l md:border-slate-200 md:pl-10">
          <div className="max-w-md space-y-6">
            {error && (
              <div
                className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                <p className="font-medium leading-relaxed">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                id="login-email"
                type="email"
                label="Email address"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading || isGoogleLoading}
                autoComplete="email"
                required
                startIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
              />

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold tracking-wide text-slate-700 select-none"
                  >
                    Password
                  </label>
                  <Link
                    to="/auth/forgot-password"
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading || isGoogleLoading}
                  autoComplete="current-password"
                  required
                  startIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
                  endIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      tabIndex={-1}
                      className="cursor-pointer rounded p-1 text-slate-400 hover:text-slate-600 focus:text-slate-600 focus:outline-none"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  }
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                className="mt-2 w-full"
                isLoading={isLoading}
                disabled={isGoogleLoading}
              >
                Sign in
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase tracking-wider">
                <span className="bg-slate-50 px-3 font-medium text-slate-400">Or continue with</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={handleGoogleSignIn}
              isLoading={isGoogleLoading}
              disabled={isLoading}
              className="w-full gap-2.5 bg-white"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  fill="#EA4335"
                />
              </svg>
              <span>Sign in with Google</span>
            </Button>

            <p className="text-xs text-slate-500">
              Don&apos;t have an account?{' '}
              <Link
                to="/auth/sign-up"
                className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
