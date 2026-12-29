import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Building2,
  AlertTriangle,
  ArrowUpDown,
  Map as MapIcon,
  X,
} from 'lucide-react';
import { Input, Button, Skeleton } from '@/components/ui';
import { useVerifiedPGs } from '../usePGs';
import { PGCard } from './PGCard';
import { PGMap } from './PGMap';
import {
  filterPGs,
  sortPGs,
  type PGFilterCriteria,
  type PGSortOption,
} from '../pgFilters';
import type { PGGender, OccupancyType } from '../types';

const POPULAR_AMENITIES = [
  'WiFi',
  'Power Backup',
  'Food Included',
  'Attached Bathroom',
  'Geyser',
  'CCTV',
  'Laundry',
  'Washing Machine',
  'Refrigerator',
  'Gym',
  'Housekeeping',
];

export const PGCatalogPage: React.FC = () => {
  const { data: pgs = [], isLoading, isError, error, refetch } = useVerifiedPGs();

  // Search input with 300ms debounce
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchInput]);

  // Filters state
  const [selectedGender, setSelectedGender] = useState<PGGender | ''>('');
  const [hasAc, setHasAc] = useState(false);
  const [hasNonAc, setHasNonAc] = useState(false);
  const [selectedOccupancies, setSelectedOccupancies] = useState<OccupancyType[]>([]);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<PGSortOption>('newest');

  // Modals & drawers state
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showMobileMap, setShowMobileMap] = useState(false);

  // Map synchronization state
  const [selectedPGId, setSelectedPGId] = useState<string | null>(null);
  const [hoveredPGId, setHoveredPGId] = useState<string | null>(null);

  // Ref tracking for focus restoration
  const mapToggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const filterToggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const mapCloseBtnRef = useRef<HTMLButtonElement | null>(null);

  // Body scroll lock & Escape key handler for mobile modals
  useEffect(() => {
    const anyModalOpen = showMobileFilters || showMobileMap;
    if (anyModalOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          if (showMobileMap) {
            setShowMobileMap(false);
            mapToggleBtnRef.current?.focus();
          } else if (showMobileFilters) {
            setShowMobileFilters(false);
            filterToggleBtnRef.current?.focus();
          }
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [showMobileFilters, showMobileMap]);

  // Focus close button on open
  useEffect(() => {
    if (showMobileMap) {
      mapCloseBtnRef.current?.focus();
    }
  }, [showMobileMap]);

  // Toggle helpers
  const toggleOccupancy = (type: OccupancyType) => {
    setSelectedOccupancies((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedGender('');
    setHasAc(false);
    setHasNonAc(false);
    setSelectedOccupancies([]);
    setMinPrice('');
    setMaxPrice('');
    setSelectedAmenities([]);
    setSortBy('newest');
    setSelectedPGId(null);
  };

  const hasActiveFilters =
    Boolean(debouncedSearch.trim()) ||
    Boolean(selectedGender) ||
    hasAc ||
    hasNonAc ||
    selectedOccupancies.length > 0 ||
    minPrice !== '' ||
    maxPrice !== '' ||
    selectedAmenities.length > 0;

  // Filter and Sort Pipeline
  const filteredAndSortedPGs = useMemo(() => {
    const criteria: PGFilterCriteria = {
      searchQuery: debouncedSearch.trim() || undefined,
      gender: selectedGender || undefined,
      hasAc: hasAc ? true : undefined,
      hasNonAc: hasNonAc ? true : undefined,
      occupancy: selectedOccupancies.length > 0 ? selectedOccupancies : undefined,
      minPrice: minPrice !== '' && !isNaN(Number(minPrice)) ? Number(minPrice) : undefined,
      maxPrice: maxPrice !== '' && !isNaN(Number(maxPrice)) ? Number(maxPrice) : undefined,
      amenities: selectedAmenities.length > 0 ? selectedAmenities : undefined,
    };

    const filtered = filterPGs(pgs, criteria);
    return sortPGs(filtered, sortBy);
  }, [
    pgs,
    debouncedSearch,
    selectedGender,
    hasAc,
    hasNonAc,
    selectedOccupancies,
    minPrice,
    maxPrice,
    selectedAmenities,
    sortBy,
  ]);

  const handleSelectFromMap = (pgId: string) => {
    setSelectedPGId(pgId);
    setShowMobileMap(false);
    mapToggleBtnRef.current?.focus();
    const cardElement = document.getElementById(`pg-card-${pgId}`);
    if (cardElement) {
      cardElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      cardElement.focus();
    }
  };

  // Common Filter Content for both sidebar and mobile drawer
  const filterContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[var(--color-rule)] pb-3">
        <h2 className="text-sm font-bold text-[var(--color-ink)]">Filters</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-seal)] hover:text-[var(--color-seal-hover)] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset all</span>
          </button>
        )}
      </div>

      {/* Gender */}
      <fieldset className="space-y-2">
        <legend className="block text-xs font-semibold text-[var(--color-ink)]">Gender</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {(['male', 'female', 'unisex'] as const).map((gender) => (
            <button
              key={gender}
              type="button"
              onClick={() =>
                setSelectedGender((prev) => (prev === gender ? '' : gender))
              }
              aria-pressed={selectedGender === gender}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                selectedGender === gender
                  ? 'border-[var(--color-seal)] bg-[var(--color-seal-tint)] text-[var(--color-seal-hover)] font-semibold'
                  : 'border-[var(--color-rule)] bg-[var(--color-paper-raised)] text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-sunken)]'
              }`}
            >
              {gender === 'male' ? 'Boys' : gender === 'female' ? 'Girls' : 'Unisex'}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Room Type (AC / Non-AC) */}
      <fieldset className="space-y-2">
        <legend className="block text-xs font-semibold text-[var(--color-ink)]">Room Type</legend>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 text-xs text-[var(--color-ink)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hasAc}
              onChange={(e) => setHasAc(e.target.checked)}
              className="rounded border-[var(--color-rule-strong)] text-[var(--color-seal)] focus:ring-[var(--color-seal)]"
            />
            <span>AC Available</span>
          </label>
          <label className="flex items-center gap-2 text-xs text-[var(--color-ink)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hasNonAc}
              onChange={(e) => setHasNonAc(e.target.checked)}
              className="rounded border-[var(--color-rule-strong)] text-[var(--color-seal)] focus:ring-[var(--color-seal)]"
            />
            <span>Non-AC Available</span>
          </label>
        </div>
      </fieldset>

      {/* Occupancy / Sharing */}
      <fieldset className="space-y-2">
        <legend className="block text-xs font-semibold text-[var(--color-ink)]">Occupancy Type</legend>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { type: 'sharing1', label: 'Single' },
            { type: 'sharing2', label: 'Double' },
            { type: 'sharing3', label: 'Triple' },
            { type: 'sharing4', label: 'Four+' },
          ].map(({ type, label }) => {
            const isSelected = selectedOccupancies.includes(type as OccupancyType);
            return (
              <button
                key={type}
                type="button"
                onClick={() => toggleOccupancy(type as OccupancyType)}
                aria-pressed={isSelected}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[var(--color-seal)] bg-[var(--color-seal-tint)] text-[var(--color-seal-hover)] font-semibold'
                    : 'border-[var(--color-rule)] bg-[var(--color-paper-raised)] text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-sunken)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Price Range */}
      <div className="space-y-2">
        <label htmlFor="min-price-filter" className="block text-xs font-semibold text-[var(--color-ink)]">
          Monthly Budget (₹)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            id="min-price-filter"
            type="number"
            placeholder="Min"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            aria-label="Minimum monthly price in Rupees"
          />
          <Input
            id="max-price-filter"
            type="number"
            placeholder="Max"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            aria-label="Maximum monthly price in Rupees"
          />
        </div>
      </div>

      {/* Amenities */}
      <fieldset className="space-y-2">
        <legend className="block text-xs font-semibold text-[var(--color-ink)]">Amenities</legend>
        <div className="flex flex-wrap gap-1.5">
          {POPULAR_AMENITIES.map((amenity) => {
            const isSelected = selectedAmenities.includes(amenity);
            return (
              <button
                key={amenity}
                type="button"
                onClick={() => toggleAmenity(amenity)}
                aria-pressed={isSelected}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[var(--color-seal)] bg-[var(--color-seal)] text-white font-semibold'
                    : 'border-[var(--color-rule)] bg-[var(--color-paper-sunken)] text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-sunken)]'
                }`}
              >
                {amenity}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Controls Bar */}
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
            Verified Accommodations
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Browse thoroughly audited and verified paying guest accommodations
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-md">
            <Input
              id="pg-search-input"
              type="search"
              placeholder="Search by PG name, city, or area..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              startIcon={<Search className="h-4 w-4" aria-hidden="true" />}
              aria-label="Search accommodations by name, city, or area"
            />
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto flex-wrap">
            {/* Mobile Map Toggle */}
            <Button
              ref={mapToggleBtnRef}
              type="button"
              variant="outline"
              size="md"
              onClick={() => setShowMobileMap(true)}
              className="lg:hidden gap-1.5"
              aria-label="Open interactive map"
            >
              <MapIcon className="h-4 w-4 text-[var(--color-seal)]" aria-hidden="true" />
              <span>Map</span>
            </Button>

            {/* Mobile Filter Toggle Button */}
            <Button
              ref={filterToggleBtnRef}
              type="button"
              variant="outline"
              size="md"
              onClick={() => setShowMobileFilters(true)}
              className="lg:hidden gap-2"
              aria-expanded={showMobileFilters}
              aria-label="Open filters dialog"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="flex h-2 w-2 rounded-full bg-[var(--color-seal)]" aria-hidden="true" />
              )}
            </Button>

            <div className="flex items-center gap-2">
              <label
                htmlFor="sort-select"
                className="text-xs font-semibold text-[var(--color-ink-muted)] whitespace-nowrap hidden sm:inline"
              >
                Sort by:
              </label>
              <div className="relative">
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as PGSortOption)}
                  className="rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] py-2 pl-3 pr-8 text-xs font-medium text-[var(--color-ink)] shadow-xs transition-colors focus:border-[var(--color-seal)] focus:outline-none focus:ring-1 focus:ring-indigo-600 cursor-pointer"
                  aria-label="Sort listings"
                >
                  <option value="newest">Newest Added</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating_desc">Highest Rated</option>
                </select>
                <ArrowUpDown
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--color-ink-muted)]"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split-Screen Layout */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Desktop Filter Panel */}
        <aside
          className="hidden lg:block lg:col-span-3 rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-5 shadow-xs sticky top-24"
          aria-label="Desktop Filter Options"
        >
          {filterContent}
        </aside>

        {/* Listings Cards Column */}
        <main className="lg:col-span-5 flex flex-col space-y-4">
          {/* Loading Skeleton State */}
          {isLoading && (
            <div
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
              role="status"
              aria-label="Loading accommodations"
            >
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-4 space-y-4"
                >
                  <Skeleton className="aspect-16/10 w-full rounded-xl" />
                  <Skeleton className="h-5 w-3/4 rounded-md" />
                  <Skeleton className="h-4 w-1/2 rounded-md" />
                  <div className="flex gap-2 pt-2">
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-6 w-16 rounded-full" />
                  </div>
                  <Skeleton className="h-8 w-full rounded-lg mt-auto" />
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {!isLoading && isError && (
            <div
              className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/50 p-12 text-center"
              role="alert"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <AlertTriangle className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[var(--color-ink)]">
                Failed to load accommodations
              </h3>
              <p className="mt-1 max-w-sm text-xs text-[var(--color-ink-muted)]">
                {error?.message || 'An error occurred while communicating with the database.'}
              </p>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => refetch()}
                className="mt-4"
              >
                Try again
              </Button>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !isError && filteredAndSortedPGs.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] p-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-seal-tint)] text-[var(--color-seal)]">
                <Building2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[var(--color-ink)]">
                No matching accommodations found
              </h3>
              <p className="mt-1 max-w-sm text-xs text-[var(--color-ink-muted)]">
                {hasActiveFilters
                  ? 'Try broadening your search query or adjusting your filters.'
                  : 'There are currently no verified PG listings available in the database.'}
              </p>
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={resetFilters}
                  className="mt-4"
                >
                  Clear all filters
                </Button>
              )}
            </div>
          )}

          {/* Cards Grid */}
          {!isLoading && !isError && filteredAndSortedPGs.length > 0 && (
            <>
              <div className="flex items-center justify-between text-xs text-[var(--color-ink-muted)]">
                <span>
                  Showing{' '}
                  <strong className="font-semibold text-[var(--color-ink)]">
                    {filteredAndSortedPGs.length}
                  </strong>{' '}
                  {filteredAndSortedPGs.length === 1 ? 'accommodation' : 'accommodations'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {filteredAndSortedPGs.map((pg) => (
                  <PGCard
                    key={pg.id}
                    pg={pg}
                    isSelected={selectedPGId === pg.id}
                    onMouseEnter={() => setHoveredPGId(pg.id)}
                    onMouseLeave={() => setHoveredPGId(null)}
                    onClick={() => setSelectedPGId(pg.id)}
                  />
                ))}
              </div>
            </>
          )}
        </main>

        {/* Desktop Split-Screen Map Container */}
        <div className="hidden lg:block lg:col-span-4 sticky top-24 h-[calc(100vh-8rem)]">
          <PGMap
            pgs={filteredAndSortedPGs}
            selectedPGId={selectedPGId}
            hoveredPGId={hoveredPGId}
            onSelectPG={handleSelectFromMap}
            className="shadow-sm"
          />
        </div>
      </div>

      {/* Accessible Mobile Filters Drawer */}
      {showMobileFilters && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[var(--color-ink)]/50 backdrop-blur-xs lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter Options Dialog"
        >
          <div className="flex h-full w-full max-w-sm flex-col bg-[var(--color-paper-raised)] shadow-xl animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between border-b border-[var(--color-rule)] px-5 py-4">
              <h2 className="text-base font-bold text-[var(--color-ink)]">Filters</h2>
              <button
                type="button"
                onClick={() => {
                  setShowMobileFilters(false);
                  filterToggleBtnRef.current?.focus();
                }}
                className="rounded-lg p-1.5 text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-sunken)] hover:text-[var(--color-ink-muted)] cursor-pointer"
                aria-label="Close filters dialog"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {filterContent}
            </div>
            <div className="border-t border-[var(--color-rule)] p-4">
              <Button
                type="button"
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => {
                  setShowMobileFilters(false);
                  filterToggleBtnRef.current?.focus();
                }}
              >
                Apply Filters ({filteredAndSortedPGs.length} Results)
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Accessible Mobile Map Drawer / Modal */}
      {showMobileMap && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[var(--color-ink)]/50 backdrop-blur-xs lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Interactive Accommodations Map Modal"
        >
          <div className="flex items-center justify-between bg-[var(--color-paper-raised)] px-4 py-3 border-b border-[var(--color-rule)]">
            <div className="flex items-center gap-2">
              <MapIcon className="h-5 w-5 text-[var(--color-seal)]" aria-hidden="true" />
              <h2 className="text-sm font-bold text-[var(--color-ink)]">
                Map ({filteredAndSortedPGs.length} PGs)
              </h2>
            </div>
            <button
              ref={mapCloseBtnRef}
              type="button"
              onClick={() => {
                setShowMobileMap(false);
                mapToggleBtnRef.current?.focus();
              }}
              className="rounded-lg p-1.5 text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-sunken)] hover:text-[var(--color-ink-muted)] cursor-pointer"
              aria-label="Close map dialog"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 p-2 bg-[var(--color-paper-sunken)]">
            <PGMap
              pgs={filteredAndSortedPGs}
              selectedPGId={selectedPGId}
              hoveredPGId={hoveredPGId}
              onSelectPG={handleSelectFromMap}
            />
          </div>
        </div>
      )}
    </div>
  );
};
