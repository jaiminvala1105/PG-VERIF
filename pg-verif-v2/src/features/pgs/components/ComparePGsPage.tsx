import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  X as XIcon,
  Star,
  MapPin,
  ShieldCheck,
  Download,
  Loader2,
} from 'lucide-react';
import { Button, Badge } from '@/components/ui';
import { usePGComparison } from '../usePGComparison';
import { useVerifiedPGs } from '../usePGs';
import { getEffectiveMinPrice, hasAcOption, hasNonAcOption } from '../pgFilters';
import type { OccupancyType } from '../types';

export const ComparePGsPage: React.FC = () => {
  const { compareIds, removePGFromCompare, clearAllCompare } = usePGComparison();
  const { data: allPGs = [], isLoading } = useVerifiedPGs();
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Match IDs with fresh PG data
  const pgs = compareIds
    .map((id) => allPGs.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleDownloadPDF = async () => {
    if (pgs.length === 0 || isGenerating) return;
    setIsGenerating(true);
    setError(null);

    try {
      // Lazy load PDF generation logic so jsPDF/html2canvas are code-split
      const { exportComparisonToPDF } = await import('../exportComparePDF');
      await exportComparisonToPDF({ pgs, allAmenities });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate PDF. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const sharingTypes: { key: OccupancyType; label: string }[] = [
    { key: 'sharing1', label: 'Single Room' },
    { key: 'sharing2', label: 'Double Sharing' },
    { key: 'sharing3', label: 'Triple Sharing' },
    { key: 'sharing4', label: 'Four Sharing' },
  ];

  // Consolidate all unique amenities across compared PGs
  const allAmenities = Array.from(
    new Set(pgs.flatMap((p) => p?.amenities || []))
  ).sort();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
        Loading property comparison...
      </div>
    );
  }

  if (pgs.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <ArrowLeftRight className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900">No accommodations to compare</h2>
        <p className="mt-2 text-xs text-slate-500">
          Select up to 3 PG listings from the catalog or detail page to view a side-by-side comparison.
        </p>
        <div className="mt-6">
          <Link to="/explore">
            <Button variant="primary" size="sm">
              Browse Listings
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to verified listings</span>
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Compare Accommodations ({pgs.length}/3)
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {error && (
            <span className="text-xs text-rose-600 font-medium" role="alert">
              {error}
            </span>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownloadPDF}
            disabled={isGenerating || pgs.length === 0}
            aria-busy={isGenerating}
            aria-label={isGenerating ? 'Generating PDF report...' : 'Download comparison as PDF'}
            className="inline-flex items-center gap-1.5"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Generating PDF...</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download PDF</span>
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearAllCompare}
            disabled={isGenerating}
          >
            Clear All
          </Button>
        </div>
      </div>

      {/* Comparison Matrix with horizontal scroll on small screens */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full border-collapse text-left text-xs" aria-label="Side-by-side property comparison table">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70">
              <th className="w-48 p-4 font-bold text-slate-500 uppercase tracking-wider text-[11px] sticky left-0 bg-slate-50/95 backdrop-blur-xs z-10 border-r border-slate-200">
                Property
              </th>
              {pgs.map((pg) => {
                if (!pg) return null;
                const minPrice = getEffectiveMinPrice(pg);
                return (
                  <th key={pg.id} className="min-w-[240px] p-4 font-normal text-slate-900 align-top">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <Link
                          to={`/explore/${pg.id}`}
                          className="font-bold text-sm text-slate-900 hover:text-indigo-600 line-clamp-1"
                        >
                          {pg.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removePGFromCompare(pg.id)}
                          className="rounded p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          aria-label={`Remove ${pg.name} from comparison`}
                        >
                          <XIcon className="h-4 w-4" />
                        </button>
                      </div>

                      {pg.images && pg.images[0] && (
                        <img
                          src={pg.images[0]}
                          alt={pg.name}
                          className="h-28 w-full rounded-lg object-cover"
                        />
                      )}

                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">{pg.city}</span>
                      </div>

                      <div className="pt-1">
                        <span className="text-[10px] text-slate-400">Starts from</span>
                        <div className="font-bold text-base text-indigo-600">
                          ₹{minPrice.toLocaleString('en-IN')}/mo
                        </div>
                      </div>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {/* Verification Status */}
            <tr>
              <td className="p-3.5 font-semibold text-slate-700 sticky left-0 bg-white border-r border-slate-100">
                Verification
              </td>
              {pgs.map((pg) => (
                <td key={pg?.id} className="p-3.5">
                  {pg?.status === 'verified' ? (
                    <Badge variant="success" size="sm">
                      <ShieldCheck className="h-3 w-3" />
                      <span>Verified</span>
                    </Badge>
                  ) : (
                    <Badge variant="secondary" size="sm">
                      Pending
                    </Badge>
                  )}
                </td>
              ))}
            </tr>

            {/* Gender */}
            <tr>
              <td className="p-3.5 font-semibold text-slate-700 sticky left-0 bg-white border-r border-slate-100">
                Gender
              </td>
              {pgs.map((pg) => (
                <td key={pg?.id} className="p-3.5 capitalize font-medium text-slate-800">
                  {pg?.gender === 'male' ? 'Boys PG' : pg?.gender === 'female' ? 'Girls PG' : 'Unisex'}
                </td>
              ))}
            </tr>

            {/* Ratings */}
            <tr>
              <td className="p-3.5 font-semibold text-slate-700 sticky left-0 bg-white border-r border-slate-100">
                Rating & Reviews
              </td>
              {pgs.map((pg) => (
                <td key={pg?.id} className="p-3.5">
                  {pg?.ratings && pg.ratings.average > 0 ? (
                    <div className="flex items-center gap-1.5">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <strong className="text-slate-900">{pg.ratings.average.toFixed(1)}</strong>
                      <span className="text-slate-500 text-[11px]">
                        ({pg.ratings.totalReviews})
                      </span>
                    </div>
                  ) : (
                    <span className="text-slate-400">No reviews</span>
                  )}
                </td>
              ))}
            </tr>

            {/* AC / Non-AC Availability */}
            <tr>
              <td className="p-3.5 font-semibold text-slate-700 sticky left-0 bg-white border-r border-slate-100">
                AC / Non-AC
              </td>
              {pgs.map((pg) => {
                if (!pg) return null;
                const hasAc = hasAcOption(pg.pricing);
                const hasNonAc = hasNonAcOption(pg.pricing);
                return (
                  <td key={pg.id} className="p-3.5 text-slate-700 space-y-1">
                    <div>{hasAc ? '✅ AC Available' : '❌ No AC'}</div>
                    <div>{hasNonAc ? '✅ Non-AC Available' : '❌ No Non-AC'}</div>
                  </td>
                );
              })}
            </tr>

            {/* AC Pricing Breakdown */}
            <tr className="bg-slate-50/50">
              <td colSpan={pgs.length + 1} className="p-2.5 font-bold text-slate-500 uppercase text-[10px] tracking-wider">
                AC Pricing by Sharing Tier
              </td>
            </tr>
            {sharingTypes.map(({ key, label }) => (
              <tr key={`ac-${key}`}>
                <td className="p-3.5 font-medium text-slate-600 pl-6 sticky left-0 bg-white border-r border-slate-100">
                  {label}
                </td>
                {pgs.map((pg) => {
                  const price = pg?.pricing?.ac?.[key];
                  return (
                    <td key={pg?.id} className="p-3.5 font-semibold text-slate-800">
                      {price ? `₹${price.toLocaleString('en-IN')}` : <span className="text-slate-300 font-normal">—</span>}
                    </td>
                  );
                })}
              </tr>
            ))}

            {/* Non-AC Pricing Breakdown */}
            <tr className="bg-slate-50/50">
              <td colSpan={pgs.length + 1} className="p-2.5 font-bold text-slate-500 uppercase text-[10px] tracking-wider">
                Non-AC Pricing by Sharing Tier
              </td>
            </tr>
            {sharingTypes.map(({ key, label }) => (
              <tr key={`nonac-${key}`}>
                <td className="p-3.5 font-medium text-slate-600 pl-6 sticky left-0 bg-white border-r border-slate-100">
                  {label}
                </td>
                {pgs.map((pg) => {
                  const price = pg?.pricing?.nonAc?.[key];
                  return (
                    <td key={pg?.id} className="p-3.5 font-semibold text-slate-800">
                      {price ? `₹${price.toLocaleString('en-IN')}` : <span className="text-slate-300 font-normal">—</span>}
                    </td>
                  );
                })}
              </tr>
            ))}

            {/* Deposit & Terms */}
            <tr className="bg-slate-50/50">
              <td colSpan={pgs.length + 1} className="p-2.5 font-bold text-slate-500 uppercase text-[10px] tracking-wider">
                Terms & Policies
              </td>
            </tr>
            <tr>
              <td className="p-3.5 font-semibold text-slate-700 sticky left-0 bg-white border-r border-slate-100">
                Security Deposit
              </td>
              {pgs.map((pg) => (
                <td key={pg?.id} className="p-3.5 font-medium text-slate-800">
                  {pg?.deposit ? `₹${pg.deposit.toLocaleString('en-IN')}` : 'Contact for info'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-3.5 font-semibold text-slate-700 sticky left-0 bg-white border-r border-slate-100">
                Notice Period
              </td>
              {pgs.map((pg) => (
                <td key={pg?.id} className="p-3.5 text-slate-700 font-medium">
                  {pg?.noticePeriod || '1 Month'}
                </td>
              ))}
            </tr>

            {/* Food Info */}
            <tr>
              <td className="p-3.5 font-semibold text-slate-700 sticky left-0 bg-white border-r border-slate-100">
                Food & Meals
              </td>
              {pgs.map((pg) => (
                <td key={pg?.id} className="p-3.5 text-slate-700">
                  {pg?.food?.available ? (
                    <div>
                      <span className="font-semibold text-emerald-700">Included</span>
                      {pg.food.type && <span className="capitalize text-slate-500"> ({pg.food.type})</span>}
                    </div>
                  ) : (
                    <span className="text-slate-400">Not included</span>
                  )}
                </td>
              ))}
            </tr>

            {/* Amenities Checklist */}
            <tr className="bg-slate-50/50">
              <td colSpan={pgs.length + 1} className="p-2.5 font-bold text-slate-500 uppercase text-[10px] tracking-wider">
                Amenities
              </td>
            </tr>
            {allAmenities.map((amenity) => (
              <tr key={amenity}>
                <td className="p-3.5 font-medium text-slate-600 sticky left-0 bg-white border-r border-slate-100">
                  {amenity}
                </td>
                {pgs.map((pg) => {
                  const hasAmenity = pg?.amenities?.some(
                    (a) => a.trim().toLowerCase() === amenity.trim().toLowerCase()
                  );
                  return (
                    <td key={pg?.id} className="p-3.5">
                      {hasAmenity ? (
                        <Check className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <span className="text-slate-300 font-normal">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
