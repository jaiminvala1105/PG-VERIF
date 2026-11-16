import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, AlertTriangle, ArrowRight } from 'lucide-react';

import { Button, Skeleton } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useVerifiedPGs } from '../usePGs';
import { PGCard } from './PGCard';

export const SavedPGsPage: React.FC = () => {
  const { profile, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const savedIds = profile?.savedItems || [];
  const hasSavedItems = savedIds.length > 0;

  const { data: allPGs = [], isLoading: isPGsLoading, isError, error, refetch } = useVerifiedPGs({
    enabled: isAuthenticated && hasSavedItems,
  });

  // Filter full PG documents that exist in savedItems
  const savedPGs = hasSavedItems ? allPGs.filter((pg) => savedIds.includes(pg.id)) : [];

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
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 space-y-4"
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
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Heart className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900">Sign in to view saved accommodations</h2>
        <p className="mt-2 text-xs text-slate-500">
          Keep track of your favorite paying guest accommodations across devices.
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
      <div className="mx-auto max-w-md px-4 py-16 text-center" role="alert">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900">Failed to load saved accommodations</h2>
        <p className="mt-2 text-xs text-slate-500">
          {error?.message || 'An error occurred while fetching your saved properties.'}
        </p>
        <div className="mt-6">
          <Button variant="primary" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Saved Accommodations
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Properties you have saved for quick access and comparison
        </p>
      </div>

      {savedPGs.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <Heart className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900">No saved accommodations yet</h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            Click the heart icon on any PG listing to save it here for later.
          </p>
          <div className="mt-6">
            <Link to="/explore">
              <Button variant="outline" size="sm" className="gap-2">
                <span>Explore Verified PGs</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-slate-500">
            Showing <strong className="font-semibold text-slate-900">{savedPGs.length}</strong>{' '}
            {savedPGs.length === 1 ? 'saved property' : 'saved properties'}
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedPGs.map((pg) => (
              <PGCard key={pg.id} pg={pg} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
