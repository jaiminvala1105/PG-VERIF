import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User as UserIcon, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { Input, Button } from '@/components/ui';
import { signupWithEmailPassword, getAuthErrorMessage } from '@/features/auth';
import { getSafeRedirectPath } from '@/app/routes/routingUtils';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = getSafeRedirectPath(location.state);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    general?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = (): boolean => {
    const nextErrors: typeof errors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = 'Full name is required.';
    } else if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters.';
    }

    if (!email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your password.';
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      await signupWithEmailPassword({
        fullName,
        email,
        pass: password,
      });
      navigate(redirectPath, { replace: true });
    } catch (err: unknown) {
      setErrors({ general: getAuthErrorMessage(err) });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-md items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full space-y-6">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)]">
            Create your account
          </h1>
          <p className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
            Join PG-VERIF to save, compare, and review verified accommodations
          </p>
        </div>

        {errors.general && (
          <div
            className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
            role="alert"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <p className="font-medium leading-relaxed">{errors.general}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            id="signup-fullname"
            type="text"
            label="Full name"
            placeholder="John Doe"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            disabled={isLoading}
            autoComplete="name"
            required
            error={errors.fullName}
            startIcon={<UserIcon className="h-4 w-4" aria-hidden="true" />}
          />

          <Input
            id="signup-email"
            type="email"
            label="Email address"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            autoComplete="email"
            required
            error={errors.email}
            startIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
          />

          <Input
            id="signup-password"
            type={showPassword ? 'text' : 'password'}
            label="Password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            autoComplete="new-password"
            required
            error={errors.password}
            helperText="Minimum 6 characters"
            startIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
            endIcon={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                tabIndex={-1}
                className="rounded p-1 text-[var(--color-ink-muted)] hover:text-[var(--color-ink-muted)] focus:outline-none focus:text-[var(--color-ink-muted)] cursor-pointer"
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

          <Input
            id="signup-confirm-password"
            type={showConfirmPassword ? 'text' : 'password'}
            label="Confirm password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={isLoading}
            autoComplete="new-password"
            required
            error={errors.confirmPassword}
            startIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
            endIcon={
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                tabIndex={-1}
                className="rounded p-1 text-[var(--color-ink-muted)] hover:text-[var(--color-ink-muted)] focus:outline-none focus:text-[var(--color-ink-muted)] cursor-pointer"
                aria-label={showConfirmPassword ? 'Hide password confirmation' : 'Show password confirmation'}
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            }
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full mt-2"
            isLoading={isLoading}
          >
            Create account
          </Button>
        </form>

        <p className="text-center text-xs text-[var(--color-ink-muted)]">
          Already have an account?{' '}
          <Link
            to="/auth/login"
            className="font-semibold text-[var(--color-seal)] hover:text-[var(--color-seal-hover)] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
