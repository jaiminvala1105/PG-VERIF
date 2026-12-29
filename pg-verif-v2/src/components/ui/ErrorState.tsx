import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  variant?: 'page' | 'inline';
  className?: string;
}

/**
 * Accessible error state with optional retry action.
 */
export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Couldn't load this section",
  message = "Check your internet connection and try again.",
  onRetry,
  retryLabel = "Try again",
  variant = 'page',
  className = '',
}) => {
  if (variant === 'inline') {
    return (
      <div
        role="alert"
        className={`rounded-lg border border-[var(--color-crimson)]/30 bg-[var(--color-crimson-tint)] p-5 text-[var(--color-ink)] ${className}`}
      >
        <div className="flex items-start gap-3">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-crimson)]"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold">{title}</p>
            {message && (
              <p className="mt-1 text-xs text-[var(--color-ink-muted)]">{message}</p>
            )}
          </div>
        </div>
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="mt-4 gap-1.5"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{retryLabel}</span>
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      role="alert"
      className={`mx-auto max-w-md px-4 py-16 text-center ${className}`}
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-crimson-tint)] text-[var(--color-crimson)]">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-xl font-semibold text-[var(--color-ink)]">{title}</h2>
      {message && (
        <p className="mt-2 text-xs text-[var(--color-ink-muted)]">{message}</p>
      )}
      {onRetry && (
        <div className="mt-6">
          <Button variant="primary" size="sm" onClick={onRetry} className="gap-1.5">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{retryLabel}</span>
          </Button>
        </div>
      )}
    </div>
  );
};
