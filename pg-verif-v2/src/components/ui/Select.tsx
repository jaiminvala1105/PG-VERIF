import React, { forwardRef, useId } from 'react';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  startIcon?: React.ReactNode;
}

/**
 * Accessible select control matching Input styling and warm editorial tokens.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      id,
      label,
      error,
      helperText,
      startIcon,
      className = '',
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const selectId = id || generatedId;
    const errorId = `${selectId}-error`;
    const helperId = `${selectId}-helper`;

    const describedBy =
      [error ? errorId : null, helperText ? helperId : null].filter(Boolean).join(' ') ||
      undefined;

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-semibold tracking-wide text-[var(--color-ink)] select-none"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {startIcon && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[var(--color-ink-muted)]">
              {startIcon}
            </div>
          )}
          <select
            ref={ref}
            id={selectId}
            disabled={disabled}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={describedBy}
            className={`block min-h-10 w-full rounded-lg border bg-[var(--color-paper-raised)] px-3 py-2 text-base sm:text-sm text-[var(--color-ink)] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:bg-[var(--color-paper-sunken)] disabled:text-[var(--color-ink-muted)] disabled:cursor-not-allowed ${
              error
                ? 'border-[var(--color-crimson)] focus:border-[var(--color-crimson)] focus:ring-[var(--color-crimson)]/20'
                : 'border-[var(--color-rule-strong)] focus:border-[var(--color-seal)] focus:ring-[var(--color-seal)]/20'
            } ${startIcon ? 'pl-9' : ''} ${className}`}
            {...props}
          >
            {children}
          </select>
        </div>
        {error && (
          <p id={errorId} className="text-xs font-medium text-[var(--color-crimson)]" role="alert">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={helperId} className="text-xs text-[var(--color-ink-muted)]">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
