import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="animate-editorial-rise flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <span className="inline-flex items-center rounded-full border border-[var(--color-seal)]/25 bg-[var(--color-seal-tint)] px-3 py-1 text-xs font-semibold tabular-nums text-[var(--color-seal)]">
        404 · Unlisted address
      </span>
      <h1 className="font-display mt-4 text-balance text-3xl font-semibold text-[var(--color-ink)] sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-pretty text-sm text-[var(--color-ink-muted)]">
        This listing or link may have moved. Head back to verified homes to keep browsing.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link to="/explore">
          <Button variant="primary">Browse PGs</Button>
        </Link>
        <Link to="/">
          <Button variant="outline">Go to Home</Button>
        </Link>
      </div>
    </div>
  );
};
