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
          ? 'border-amber-200 bg-amber-50/40'
          : 'border-slate-200 bg-[var(--color-paper-raised)]'
      }`}
    >
      <p
        className={`text-xs font-medium ${
          isWarning ? 'text-amber-900' : 'text-[var(--color-ink-muted)]'
        }`}
      >
        {label}
      </p>
      <p
        className={`mt-2 text-3xl font-semibold tabular-nums ${
          isWarning ? 'text-amber-950' : 'text-[var(--color-ink)]'
        }`}
      >
        {value}
      </p>
      {footer && (
        <div
          className={`mt-3 border-t pt-2 text-[11px] ${
            isWarning
              ? 'border-amber-200/60 text-amber-800'
              : 'border-slate-100 text-[var(--color-ink-muted)]'
          }`}
        >
          {footer}
        </div>
      )}
    </div>
  );
};
