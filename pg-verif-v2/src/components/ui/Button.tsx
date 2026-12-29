import React, { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled = false,
      className = '',
      type = 'button',
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'relative inline-flex items-center justify-center font-medium transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer';

    const variants = {
      primary:
        'bg-[var(--color-seal)] text-[var(--color-paper)] hover:bg-[var(--color-seal-hover)] active:opacity-95 focus-visible:ring-[var(--color-seal)]',
      secondary:
        'bg-[var(--color-ink)] text-[var(--color-paper)] hover:opacity-90 active:opacity-95 focus-visible:ring-[var(--color-ink)]',
      outline:
        'border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] text-[var(--color-ink)] hover:bg-[var(--color-paper-sunken)] active:bg-stone-200/70 focus-visible:ring-[var(--color-seal)]',
      ghost:
        'text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-sunken)] hover:text-[var(--color-ink)] active:bg-stone-200/70 focus-visible:ring-[var(--color-ink-muted)]',
      danger:
        'bg-[var(--color-crimson)] text-[var(--color-paper)] hover:opacity-90 active:opacity-95 focus-visible:ring-[var(--color-crimson)]',
    };

    const sizes = {
      sm: 'text-xs px-2.5 py-1.5 gap-1.5 before:absolute before:-inset-y-1.5 before:-inset-x-1',
      md: 'min-h-10 text-sm px-4 py-2 gap-2',
      lg: 'min-h-11 text-base px-5 py-2.5 gap-2.5',
      icon: 'h-10 w-10 p-0',
    };

    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading ? 'true' : undefined}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {isLoading && (
          <Loader2 className="h-4 w-4 animate-spin text-current" aria-hidden="true" />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
