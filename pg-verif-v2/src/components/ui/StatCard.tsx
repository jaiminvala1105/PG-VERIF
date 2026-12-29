import React from 'react';

export interface StatCardProps {
  label: string;
  value: number | string;
  footer?: React.ReactNode;
  tone?: 'default' | 'warning';
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  footer,
  tone = 'default',
}) => {
  const isWarning = tone === 'warning';

  return (
    <div
      className={`rounded-lg border p-5 ${
        isWarning
          ? 'border-[var(--color-ochre)]/35 bg-[var(--color-ochre-tint)]'
          : 'border-[var(--color-rule)] bg-[var(--color-paper-raised)]'
      }`}
    >
      <p
        className={`text-xs font-medium ${
          isWarning ? 'text-[var(--color-ochre)]' : 'text-[var(--color-ink-muted)]'
        }`}
      >
        {label}
      </p>
      <p
        className={`mt-2 text-3xl font-semibold tabular-nums ${
          isWarning ? 'text-[var(--color-ink)]' : 'text-[var(--color-ink)]'
        }`}
      >
        {value}
      </p>
      {footer && (
        <div
          className={`mt-3 border-t pt-2 text-[11px] ${
            isWarning
              ? 'border-[var(--color-ochre)]/25 text-[var(--color-ochre)]'
              : 'border-[var(--color-rule)] text-[var(--color-ink-muted)]'
          }`}
        >
          {footer}
        </div>
      )}
    </div>
  );
};
