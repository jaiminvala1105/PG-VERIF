import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, X, ArrowRight, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui';
import { usePGComparison } from '../usePGComparison';
import { useVerifiedPGs } from '../usePGs';

export const CompareFloatingBar: React.FC = () => {
  const { compareIds, removePGFromCompare, clearAllCompare, limitWarning, clearWarning, maxCompare } =
    usePGComparison();
  const { data: allPGs = [] } = useVerifiedPGs({
    enabled: compareIds.length > 0,
  });

  if (compareIds.length === 0 && !limitWarning) {
    return null;
  }

  // Resolve lightweight metadata for selected PGs
  const comparedPGs = compareIds
    .map((id) => allPGs.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-200"
      role="region"
      aria-label="Property comparison tray"
    >
      <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 shadow-2xl backdrop-blur-md">
        {limitWarning && (
          <div
            className="mb-2.5 flex items-center justify-between rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-800 border border-amber-200"
            role="alert"
          >
            <div className="flex items-center gap-1.5 font-medium">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
              <span>{limitWarning}</span>
            </div>
            <button
              type="button"
              onClick={clearWarning}
              className="text-amber-600 hover:text-amber-800 p-0.5 cursor-pointer"
              aria-label="Dismiss warning"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-xs font-bold text-slate-900 whitespace-nowrap">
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
                    className="inline-flex items-center gap-1 rounded-full bg-slate-100 pl-2.5 pr-1 py-1 text-[11px] font-medium text-slate-700 border border-slate-200"
                  >
                    <span className="max-w-[100px] truncate">{pg?.name || 'Selected PG'}</span>
                    <button
                      type="button"
                      onClick={() => removePGFromCompare(id)}
                      className="rounded-full p-0.5 hover:bg-slate-200 text-slate-400 hover:text-slate-600 cursor-pointer"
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
              className="text-xs font-medium text-slate-500 hover:text-slate-700 px-2 py-1 cursor-pointer"
            >
              Clear
            </button>
            <Link to="/compare-pgs">
              <Button variant="primary" size="sm" className="gap-1.5 whitespace-nowrap">
                <span>Compare Now</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
