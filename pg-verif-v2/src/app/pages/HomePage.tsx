import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, ShieldCheck, X } from 'lucide-react';
import { Button, ErrorState, Skeleton } from '@/components/ui';
import { useVerifiedPGs } from '@/features/pgs/usePGs';
import { getEffectiveMinPrice } from '@/features/pgs/pgFilters';
import { getErrorMessage } from '@/lib/errors';

const formatOpenComplaints = (count: number): string => {
  const safeCount = Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
  return `${safeCount} ${safeCount === 1 ? 'open complaint' : 'open complaints'}`;
};

const ONBOARDING_STORAGE_KEY = 'pgverif-onboarding-dismissed';

const readOnboardingDismissed = (): boolean => {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

export const HomePage: React.FC = () => {
  const { data: pgs = [], isLoading, isError, error, refetch } = useVerifiedPGs();
  const [onboardingDismissed, setOnboardingDismissed] = useState<boolean>(readOnboardingDismissed);
  const leadPG = pgs[0] ?? null;
  const ledgerPGs = pgs.slice(1, 5);

  const dismissOnboarding = () => {
    setOnboardingDismissed(true);
    try {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
  };

  return (
    <div>
      {/* Quiet editorial hero band */}
      <section className="border-b border-[var(--color-rule)] bg-[var(--color-paper-sunken)] text-[var(--color-ink)]">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vw,5.5rem)] sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
            <div className="animate-editorial-rise min-w-0 lg:col-span-7">
              <p className="text-xs font-medium tracking-[0.06em] text-[var(--color-seal)]">
                Verified PGs &amp; Flatmates
              </p>
              <h1 className="font-display mt-4 text-balance text-[clamp(2.25rem,4.5vw,3.75rem)] font-medium leading-[1.04] tracking-[-0.025em] text-[var(--color-ink)]">
                Verified PG homes without broker surprises.
              </h1>
              <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-[var(--color-ink-muted)] sm:text-lg">
                Compare room rents, check open tenant complaints, and match with compatible flatmates before you move in.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6">
                <Link to="/explore" className="group w-full sm:w-auto">
                  <Button size="lg" className="w-full gap-2 sm:w-auto">
                    <span>Browse PGs</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:translate-x-0.5 motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </Button>
                </Link>
                <Link
                  to="/find-roommates"
                  className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--color-ink)] underline decoration-[var(--color-rule-strong)] underline-offset-4 transition-colors duration-150 hover:text-[var(--color-seal)] hover:decoration-[var(--color-seal)]"
                >
                  Find flatmates
                </Link>
              </div>
            </div>

            {/* Warm-paper inspection sheet */}
            <div
              className="animate-editorial-rise min-w-0 lg:col-span-5"
              style={{ animationDelay: '90ms' }}
            >
              {isLoading ? (
                <Skeleton className="h-64 w-full rounded-lg bg-[var(--color-rule)]/60" />
              ) : isError ? (
                <ErrorState
                  variant="inline"
                  title="Couldn't load verified PGs"
                  message={getErrorMessage(error, 'Check your internet connection and try again.')}
                  onRetry={() => refetch()}
                />
              ) : leadPG ? (
                <Link
                  to={`/explore/${leadPG.id}`}
                  className="group block rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6 text-[var(--color-ink)] shadow-[var(--shadow-card)] transition-transform duration-150 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.06em] text-[var(--color-moss)]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Verified PG</span>
                    </span>
                    <span className="text-xs font-medium tabular-nums text-[var(--color-ink-muted)]">
                      {formatOpenComplaints(leadPG.pendingComplaintsCount)}
                    </span>
                  </div>
                  <h2 className="font-display mt-5 break-words line-clamp-2 text-2xl font-semibold tracking-[-0.015em] text-[var(--color-ink)] group-hover:text-[var(--color-seal)] sm:text-3xl">
                    {leadPG.name}
                  </h2>
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--color-ink-muted)]">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {leadPG.address ? `${leadPG.address}, ${leadPG.city}` : leadPG.city}
                    </span>
                  </p>
                  <div className="mt-8 flex items-baseline justify-between border-t border-[var(--color-rule)] pt-4">
                    <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                      Starting rent
                    </span>
                    <span className="font-display text-2xl font-semibold tabular-nums text-[var(--color-ink)]">
                      {getEffectiveMinPrice(leadPG) > 0
                        ? `₹${getEffectiveMinPrice(leadPG).toLocaleString('en-IN')}/mo`
                        : 'Contact owner'}
                    </span>
                  </div>
                </Link>
              ) : (
                <div className="rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6 text-[var(--color-ink-muted)]">
                  <p className="text-sm font-semibold text-[var(--color-ink)]">
                    No verified PGs listed yet
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                    New listings appear here once reviewed. You can browse flatmate profiles in the meantime.
                  </p>
                  <Link
                    to="/find-roommates"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-seal)] hover:underline"
                  >
                    <span>Find Flatmates</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Ruled editorial ledger for additional verified PGs */}
      {!isLoading && !isError && ledgerPGs.length > 0 && (
        <section
          aria-label="More verified PGs"
          className="animate-editorial-rise mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
          style={{ animationDelay: '160ms' }}
        >
          <div className="flex items-baseline justify-between gap-4 border-b border-[var(--color-rule-strong)] pb-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
              More verified PGs
            </h2>
            <Link
              to="/explore"
              className="inline-flex min-h-11 items-center text-xs font-semibold text-[var(--color-seal)] underline-offset-4 hover:underline"
            >
              Browse all PGs
            </Link>
          </div>

          <ul className="divide-y divide-[var(--color-rule)]">
            {ledgerPGs.map((pg) => {
              const minRent = getEffectiveMinPrice(pg);
              return (
                <li key={pg.id}>
                  <Link
                    to={`/explore/${pg.id}`}
                    className="group flex flex-col gap-2 py-5 transition-colors duration-150 hover:bg-[var(--color-paper-sunken)] sm:flex-row sm:items-center sm:justify-between sm:px-3"
                  >
                    <div className="min-w-0">
                      <p className="font-display truncate text-lg font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-seal)]">
                        {pg.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{pg.city}</span>
                      </p>
                    </div>
                    <div className="flex w-full items-center justify-between gap-4 text-xs sm:w-auto sm:shrink-0 sm:justify-end sm:gap-6">
                      <span
                        className={`tabular-nums font-medium ${
                          pg.pendingComplaintsCount > 0
                            ? 'text-[var(--color-ochre)]'
                            : 'text-[var(--color-moss)]'
                        }`}
                      >
                        {formatOpenComplaints(pg.pendingComplaintsCount)}
                      </span>
                      <span className="shrink-0 text-right text-base font-semibold tabular-nums text-[var(--color-ink)] sm:min-w-28">
                        {minRent > 0 ? `₹${minRent.toLocaleString('en-IN')}/mo` : 'Contact owner'}
                      </span>
                      <ArrowRight
                        className="hidden h-4 w-4 text-[var(--color-seal)] opacity-0 -translate-x-1 transition-all duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:opacity-100 group-hover:translate-x-0 sm:block motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Dismissible 3-step quick-start strip (flat, unboxed columns) */}
      {!onboardingDismissed && (
        <section
          aria-label="Getting started with PG-VERIF"
          className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8"
        >
          <div className="border-t border-[var(--color-rule)] pt-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-medium text-[var(--color-ink)]">
                How PG-VERIF works
              </h2>
              <button
                type="button"
                onClick={dismissOnboarding}
                aria-label="Dismiss quick start guide"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[var(--color-ink-muted)] transition-colors hover:bg-[var(--color-paper-sunken)] hover:text-[var(--color-ink)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 divide-y divide-[var(--color-rule)] md:grid-cols-3 md:gap-0 md:divide-x md:divide-y-0">
              <Link to="/explore" className="group block pt-4 first:pt-0 md:pt-0 md:pr-8">
                <p className="text-xs font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-seal)]">
                  1. Inspect verified homes
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  Filter by city and budget, and check open tenant complaints before visiting.
                </p>
              </Link>

              <Link to="/compare-pgs" className="group block pt-4 md:px-8 md:pt-0">
                <p className="text-xs font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-seal)]">
                  2. Compare up to 3
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  Review room sharing rates and amenities side by side, or export a PDF.
                </p>
              </Link>

              <Link to="/find-roommates" className="group block pt-4 md:pl-8 md:pt-0">
                <p className="text-xs font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-seal)]">
                  3. Match flatmates
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  Set your budget and lifestyle to see compatibility scores.
                </p>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
