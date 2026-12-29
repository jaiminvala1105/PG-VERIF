import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'danger' | 'outline';
  size?: 'sm' | 'md';
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  className = '',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center font-medium rounded-full transition-colors select-none';

  const variants = {
    default: 'bg-[var(--color-seal-tint)] text-[var(--color-seal)] border border-[var(--color-seal)]/25',
    secondary: 'bg-[var(--color-paper-sunken)] text-[var(--color-ink)] border border-[var(--color-rule)]',
    success: 'bg-[var(--color-moss-tint)] text-[var(--color-moss)] border border-[var(--color-moss)]/25',
    warning: 'bg-[var(--color-ochre-tint)] text-[var(--color-ochre)] border border-[var(--color-ochre)]/30',
    danger: 'bg-[var(--color-crimson-tint)] text-[var(--color-crimson)] border border-[var(--color-crimson)]/25',
    outline: 'bg-transparent text-[var(--color-ink-muted)] border border-[var(--color-rule-strong)]',
  };

  const dotColors = {
    default: 'bg-[var(--color-seal)]',
    secondary: 'bg-[var(--color-ink-muted)]',
    success: 'bg-[var(--color-moss)]',
    warning: 'bg-[var(--color-ochre)]',
    danger: 'bg-[var(--color-crimson)]',
    outline: 'bg-[var(--color-ink-muted)]',
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
  };

  return (
    <span
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${dotColors[variant]}`}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
};
