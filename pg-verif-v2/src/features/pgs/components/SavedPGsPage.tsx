import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';

import { Button, EmptyState, ErrorState, Skeleton } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { usePGsByIds } from '../usePGs';
import { PGCard } from './PGCard';

export const SavedPGsPage: React.FC = () => {
  const { profile, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const savedIds = profile?.savedItems || [];
  const hasSavedItems = savedIds.length > 0;

  const { data: savedPGs = [], isLoading: isPGsLoading, isError, error, refetch } = usePGsByIds(
    savedIds,
    { enabled: isAuthenticated && hasSavedItems }
  );

  const isLoading = isAuthLoading || (isAuthenticated && hasSavedItems && isPGsLoading);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <Skeleton className="h-8 w-48 rounded-lg" />
        <Skeleton className="h-4 w-72 rounded-md" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex flex-col overflow-hidden rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-4 space-y-4"
            >
              <Skeleton className="aspect-16/10 w-full rounded-xl" />
              <Skeleton className="h-5 w-3/4 rounded-md" />
              <Skeleton className="h-4 w-1/2 rounded-md" />
              <Skeleton className="h-8 w-full rounded-lg mt-auto" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-seal-tint)] text-[var(--color-seal)]">
          <Heart className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-semibold text-[var(--color-ink)]">Sign in to see your saved PGs</h2>
        <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
          Your saved listings stay synced across all your devices.
        </p>
        <div className="mt-6">
          <Link to="/auth/login">
            <Button variant="primary" size="md" className="w-full">
              Sign In
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Couldn't load your saved PGs"
        message={error?.message || 'Check your internet connection and try again.'}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="border-b border-[var(--color-rule)] pb-4">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">
          Saved PGs
        </h1>
        <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
          Shortlisted homes ready to compare side by side.
        </p>
      </div>

      {savedPGs.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-6 w-6 text-[var(--color-crimson)]" aria-hidden="true" />}
          title="No saved PGs yet"
          description="Tap the heart icon on any PG to keep it here for quick comparison."
          action={
            <Link to="/explore">
              <Button variant="outline" size="sm" className="gap-2">
                <span>Browse PGs</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
            <span>
              Showing <strong className="font-semibold text-[var(--color-ink)]">{savedPGs.length}</strong>{' '}
              {savedPGs.length === 1 ? 'saved property' : 'saved properties'}
            </span>
            {savedPGs.length >= 2 && (
              <Link
                to="/compare-pgs"
                className="group inline-flex items-center gap-1 font-semibold text-[var(--color-seal)] hover:underline"
              >
                <span>Compare shortlisted PGs</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:translate-x-0.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Link>
            )}
          </div>
          <div className="animate-editorial-rise grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedPGs.map((pg) => (
              <PGCard key={pg.id} pg={pg} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
