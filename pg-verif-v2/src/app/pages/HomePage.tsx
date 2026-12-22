import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, ShieldCheck, RefreshCw, AlertCircle } from 'lucide-react';
import { Button, Skeleton } from '@/components/ui';
import { useVerifiedPGs } from '@/features/pgs/usePGs';
import { getEffectiveMinPrice } from '@/features/pgs/pgFilters';
import { getErrorMessage } from '@/lib/errors';

export const HomePage: React.FC = () => {
  const { data: pgs = [], isLoading, isError, error, refetch } = useVerifiedPGs();
  const leadPG = pgs[0] ?? null;
  const ledgerPGs = pgs.slice(1, 5);

  return (
    <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vw,5.5rem)] sm:px-6 lg:px-8">
      {/* Asymmetric editorial hero */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-seal)]">
            Inspected PG &amp; Flatmate Directory
          </p>
          <h1 className="font-display mt-4 text-balance text-[clamp(2.35rem,4.8vw,4.1rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--color-ink)]">
            Verified PG homes without broker surprises.
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-[var(--color-ink-muted)] sm:text-lg">
            Compare transparent room rents, inspect live tenant complaint records, and match with compatible flatmates before you sign.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link to="/explore">
              <Button
                size="lg"
                className="gap-2 bg-[var(--color-seal)] hover:bg-[var(--color-seal-hover)] focus-visible:ring-[var(--color-seal)]"
              >
                <span>Browse Verified PGs</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link
              to="/find-roommates"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--color-ink)] underline decoration-slate-300 underline-offset-4 transition-colors duration-150 hover:text-[var(--color-seal)] hover:decoration-[var(--color-seal)]"
            >
              Find Flatmates
            </Link>
          </div>
        </div>

        {/* Right: Single featured inspected sheet */}
        <div className="lg:col-span-5">
          {isLoading ? (
            <Skeleton className="h-64 w-full rounded-xl" />
          ) : isError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-5">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-rose-900">Unable to load verified listings</p>
                  <p className="mt-1 text-xs text-rose-700">{getErrorMessage(error)}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-4 gap-1.5 bg-white">
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </Button>
            </div>
          ) : leadPG ? (
            <Link
              to={`/explore/${leadPG.id}`}
              className="group block rounded-xl border border-slate-200/90 bg-[var(--color-paper-raised)] p-6 transition-colors duration-150 hover:border-[var(--color-seal)]"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-moss)]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Featured Verified Listing</span>
                </span>
                <span className="text-xs tabular-nums text-[var(--color-ink-muted)]">
                  {leadPG.pendingComplaintsCount} open tickets
                </span>
              </div>
              <h2 className="font-display mt-4 text-2xl font-semibold tracking-[-0.01em] text-[var(--color-ink)] group-hover:text-[var(--color-seal)]">
                {leadPG.name}
              </h2>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[var(--color-ink-muted)]">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{leadPG.address ? `${leadPG.address}, ${leadPG.city}` : leadPG.city}</span>
              </p>
              <div className="mt-6 flex items-baseline justify-between border-t border-slate-200/80 pt-4">
                <span className="text-xs font-medium text-[var(--color-ink-muted)]">Monthly starting rent</span>
                <span className="text-lg font-semibold tabular-nums text-[var(--color-ink)]">
                  {getEffectiveMinPrice(leadPG) > 0
                    ? `₹${getEffectiveMinPrice(leadPG).toLocaleString('en-IN')}/mo`
                    : 'Contact owner'}
                </span>
              </div>
            </Link>
          ) : null}
        </div>
      </div>

      {/* Ruled editorial ledger for additional verified listings */}
      {!isLoading && !isError && ledgerPGs.length > 0 && (
        <section aria-label="More verified accommodations" className="mt-16 border-t border-slate-200 pt-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-ink-muted)]">
              More Inspected Properties
            </h2>
            <Link
              to="/explore"
              className="text-xs font-semibold text-[var(--color-seal)] underline-offset-4 hover:underline"
            >
              View full directory
            </Link>
          </div>

          <ul className="mt-4 divide-y divide-slate-200">
            {ledgerPGs.map((pg) => {
              const minRent = getEffectiveMinPrice(pg);
              return (
                <li key={pg.id}>
                  <Link
                    to={`/explore/${pg.id}`}
                    className="group flex flex-col gap-2 py-4 transition-colors duration-150 hover:bg-slate-100/50 sm:flex-row sm:items-center sm:justify-between sm:px-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-seal)]">
                        {pg.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{pg.city}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-6 text-xs sm:shrink-0">
                      <span className="tabular-nums text-[var(--color-ink-muted)]">
                        {pg.pendingComplaintsCount} open tickets
                      </span>
                      <span className="min-w-24 text-right text-sm font-semibold tabular-nums text-[var(--color-ink)]">
                        {minRent > 0 ? `₹${minRent.toLocaleString('en-IN')}/mo` : 'Contact owner'}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
};
