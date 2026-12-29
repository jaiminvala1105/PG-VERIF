import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, X, ArrowRight, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui';
import { usePGComparison } from '../usePGComparison';
import { usePGsByIds } from '../usePGs';

export const CompareFloatingBar: React.FC = () => {
  const { compareIds, removePGFromCompare, clearAllCompare, limitWarning, clearWarning, maxCompare } =
    usePGComparison();
  const { data: comparedPGs = [] } = usePGsByIds(compareIds, {
    enabled: compareIds.length > 0,
  });

  if (compareIds.length === 0 && !limitWarning) {
    return null;
  }

  return (
    <div
      className="animate-tray-rise fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-40 w-[95%] max-w-2xl -translate-x-1/2"
      role="region"
      aria-label="Property comparison tray"
    >
      <div className="rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-3.5 shadow-[var(--shadow-elevated)]">
        {limitWarning && (
          <div
            className="mb-2.5 flex items-center justify-between rounded-lg bg-[var(--color-ochre-tint)] px-3 py-1.5 text-xs text-[var(--color-ochre)] border border-[var(--color-ochre)]/30"
            role="alert"
          >
            <div className="flex items-center gap-1.5 font-medium">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[var(--color-ochre)]" aria-hidden="true" />
              <span>{limitWarning}</span>
            </div>
            <button
              type="button"
              onClick={clearWarning}
              className="text-[var(--color-ochre)] hover:opacity-80 p-0.5 cursor-pointer"
              aria-label="Dismiss warning"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-seal-tint)] text-[var(--color-seal)]">
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-xs font-bold text-[var(--color-ink)] whitespace-nowrap">
                Compare ({compareIds.length}/{maxCompare})
              </span>
            </div>

            {/* Thumbnail pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
              {compareIds.map((id) => {
                const pg = comparedPGs.find((p) => p?.id === id);
                return (
                  <span
                    key={id}
                    className="animate-pill-in inline-flex items-center gap-1 rounded-full bg-[var(--color-paper-sunken)] pl-2.5 pr-1 py-1 text-[11px] font-medium text-[var(--color-ink)] border border-[var(--color-rule)]"
                  >
                    <span className="max-w-[100px] truncate">{pg?.name || 'Selected PG'}</span>
                    <button
                      type="button"
                      onClick={() => removePGFromCompare(id)}
                      className="relative rounded-full p-0.5 hover:bg-stone-200 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] before:absolute before:-inset-2 cursor-pointer"
                      aria-label={`Remove ${pg?.name || 'property'} from comparison`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={clearAllCompare}
              className="min-h-10 text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] px-3 py-1 cursor-pointer"
            >
              Clear
            </button>
            <Link to="/compare-pgs" className="group">
              <Button variant="primary" size="sm" className="gap-1.5 whitespace-nowrap">
                <span>Compare Now</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:translate-x-0.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
