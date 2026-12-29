import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Star,
  ShieldCheck,
  Wind,
  CheckCircle2,
  Utensils,
  FileText,
  AlertTriangle,
  Building2,
  Calendar,
  CreditCard,
} from 'lucide-react';
import { Badge, Button, Skeleton } from '@/components/ui';
import { usePG } from '../usePGs';
import { PGMap } from './PGMap';
import { FavoriteButton } from './FavoriteButton';
import { CompareButton } from './CompareButton';
import { PGReviewsSection } from '@/features/reviews/components/PGReviewsSection';
import { FileComplaintModal } from '@/features/complaints/components/FileComplaintModal';

import { getEffectiveMinPrice, hasAcOption, hasNonAcOption } from '../pgFilters';


import type { OccupancyType } from '../types';

export const PGDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: pg, isLoading, isError, error, refetch } = usePG(id || '');

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8" role="status" aria-label="Loading accommodation details">
        <Skeleton className="h-9 w-36 rounded-lg" />
        <Skeleton className="aspect-21/9 w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-10 w-3/4 rounded-lg" />
            <Skeleton className="h-6 w-1/2 rounded-md" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center" role="alert">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-[var(--color-ink)]">Failed to load accommodation</h2>
        <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
          {error?.message || 'An error occurred while loading this PG listing.'}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/explore">
            <Button variant="outline" size="sm">
              Back to Explore
            </Button>
          </Link>
          <Button variant="primary" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!pg) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-seal-tint)] text-[var(--color-seal)]">
          <Building2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-[var(--color-ink)]">Accommodation not found</h2>
        <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
          The requested PG listing could not be found or is no longer available.
        </p>
        <div className="mt-6">
          <Link to="/explore">
            <Button variant="primary" size="sm">
              Return to Catalog
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const defaultImage =
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80';
  const images = pg.images && pg.images.length > 0 ? pg.images : [defaultImage];
  const minPrice = getEffectiveMinPrice(pg);
  const offersAc = hasAcOption(pg.pricing);
  const offersNonAc = hasNonAcOption(pg.pricing);

  const occupancyLabels: Record<OccupancyType, string> = {
    sharing1: 'Single Sharing',
    sharing2: 'Double Sharing',
    sharing3: 'Triple Sharing',
    sharing4: 'Four Sharing',
  };

  const genderLabels = {
    male: 'Boys PG',
    female: 'Girls PG',
    unisex: 'Unisex PG',
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-8">
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-seal)] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to verified listings</span>
        </Link>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => setIsComplaintModalOpen(true)}
            className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200"
          >
            <AlertTriangle className="h-4 w-4 text-rose-500 mr-1.5" />
            <span>Lodge Complaint</span>
          </Button>
          <CompareButton pgId={pg.id} size="md" showText={true} />
          <FavoriteButton pgId={pg.id} size="md" showText={true} />
        </div>
      </div>

      <FileComplaintModal
        isOpen={isComplaintModalOpen}
        onClose={() => setIsComplaintModalOpen(false)}
        pgId={pg.id}
        pgName={pg.name}
        ownerId={pg.ownerId}
      />



      {/* Main header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-[var(--color-rule)] pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
              {pg.name}
            </h1>
            <Badge variant="secondary" size="md">
              {genderLabels[pg.gender] || pg.gender}
            </Badge>
            {pg.status === 'verified' && (
              <Badge variant="success" size="md">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Verified Property</span>
              </Badge>
            )}
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--color-ink-muted)]">
            <MapPin className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" aria-hidden="true" />
            <span>
              {pg.address ? `${pg.address}, ` : ''}
              {pg.city}
            </span>
          </p>
        </div>

        {/* Starting Price & Rating Pill */}
        <div className="flex items-center gap-4 sm:flex-col sm:items-end">
          {pg.ratings && pg.ratings.average > 0 && (
            <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 border border-amber-200">
              <Star className="h-4 w-4 fill-amber-500 text-amber-500" aria-hidden="true" />
              <span>{pg.ratings.average.toFixed(1)} / 5.0</span>
              <span className="font-normal text-amber-700">({pg.ratings.totalReviews} reviews)</span>
            </div>
          )}
          <div className="text-right">
            <span className="text-xs text-[var(--color-ink-muted)] font-medium">Starts from</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-[var(--color-ink)]">
                ₹{minPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-[var(--color-ink-muted)] font-normal">/ month</span>
            </div>
          </div>
        </div>
      </div>

      {/* Image Gallery */}
      <section aria-label="Photo Gallery" className="space-y-3">
        <div className="relative aspect-16/9 sm:aspect-21/9 w-full overflow-hidden rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-sunken)] shadow-xs">
          <img
            src={images[activeImageIndex] || defaultImage}
            alt={`${pg.name} photo ${activeImageIndex + 1}`}
            width={1280}
            height={720}
            decoding="async"
            className="h-full w-full object-cover transition-opacity duration-300"
          />
        </div>
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Gallery thumbnails">
            {images.map((imgUrl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImageIndex(idx)}
                aria-label={`View photo ${idx + 1}`}
                role="tab"
                aria-selected={activeImageIndex === idx}
                className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                  activeImageIndex === idx
                    ? 'border-[var(--color-seal)] ring-2 ring-[var(--color-seal)]/20 opacity-100'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={imgUrl}
                  alt={`Thumbnail ${idx + 1}`}
                  width={96}
                  height={64}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Details Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left 2 Cols: Main Info */}
        <div className="lg:col-span-2 space-y-8">
          {/* Room Pricing & Sharing Tiers */}
          <section className="space-y-4 rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6 shadow-xs">
            <h2 className="text-lg font-bold text-[var(--color-ink)]">Room Options & Pricing</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* AC Rooms */}
              <div className="rounded-xl border border-[var(--color-rule)] p-4 space-y-3 bg-[var(--color-paper-sunken)]/50">
                <div className="flex items-center gap-2">
                  <Wind className="h-4 w-4 text-[var(--color-seal)]" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-[var(--color-ink)]">AC Accommodations</h3>
                </div>
                {offersAc ? (
                  <ul className="space-y-2 text-xs divide-y divide-[var(--color-rule)]">
                    {(['sharing1', 'sharing2', 'sharing3', 'sharing4'] as OccupancyType[]).map(
                      (tier) => {
                        const price = pg.pricing?.ac?.[tier];
                        if (!price) return null;
                        return (
                          <li key={tier} className="flex justify-between items-center pt-2">
                            <span className="text-[var(--color-ink-muted)]">{occupancyLabels[tier]}</span>
                            <span className="font-bold text-[var(--color-ink)]">
                              ₹{price.toLocaleString('en-IN')}/mo
                            </span>
                          </li>
                        );
                      }
                    )}
                  </ul>
                ) : (
                  <p className="text-xs text-[var(--color-ink-muted)]">No AC rooms available.</p>
                )}
              </div>

              {/* Non-AC Rooms */}
              <div className="rounded-xl border border-[var(--color-rule)] p-4 space-y-3 bg-[var(--color-paper-sunken)]/50">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-[var(--color-ink-muted)]" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-[var(--color-ink)]">Non-AC Accommodations</h3>
                </div>
                {offersNonAc ? (
                  <ul className="space-y-2 text-xs divide-y divide-[var(--color-rule)]">
                    {(['sharing1', 'sharing2', 'sharing3', 'sharing4'] as OccupancyType[]).map(
                      (tier) => {
                        const price = pg.pricing?.nonAc?.[tier];
                        if (!price) return null;
                        return (
                          <li key={tier} className="flex justify-between items-center pt-2">
                            <span className="text-[var(--color-ink-muted)]">{occupancyLabels[tier]}</span>
                            <span className="font-bold text-[var(--color-ink)]">
                              ₹{price.toLocaleString('en-IN')}/mo
                            </span>
                          </li>
                        );
                      }
                    )}
                  </ul>
                ) : (
                  <p className="text-xs text-[var(--color-ink-muted)]">No Non-AC rooms available.</p>
                )}
              </div>
            </div>
          </section>

          {/* Amenities */}
          <section className="space-y-4 rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6 shadow-xs">
            <h2 className="text-lg font-bold text-[var(--color-ink)]">Amenities</h2>
            {pg.amenities && pg.amenities.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {pg.amenities.map((amenity) => (
                  <div key={amenity} className="flex items-center gap-2 text-xs text-[var(--color-ink)]">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--color-ink-muted)]">No specific amenities listed.</p>
            )}
          </section>

          {/* Food Information */}
          <section className="space-y-4 rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6 shadow-xs">
            <div className="flex items-center gap-2">
              <Utensils className="h-5 w-5 text-[var(--color-seal)]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[var(--color-ink)]">Food & Dining</h2>
            </div>
            {pg.food?.available ? (
              <div className="space-y-2 text-xs text-[var(--color-ink)]">
                <p>
                  <strong className="font-semibold text-[var(--color-ink)]">Food Available:</strong> Yes
                </p>
                {pg.food.type && (
                  <p>
                    <strong className="font-semibold text-[var(--color-ink)]">Dietary options:</strong>{' '}
                    <span className="capitalize">{pg.food.type}</span>
                  </p>
                )}
                {pg.food.mealPlans && pg.food.mealPlans.length > 0 && (
                  <div>
                    <strong className="font-semibold text-[var(--color-ink)]">Meals included:</strong>{' '}
                    {pg.food.mealPlans.join(', ')}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-[var(--color-ink-muted)]">Meals not included or self-cooking options.</p>
            )}
          </section>

          {/* House Rules */}
          {pg.rules && pg.rules.length > 0 && (
            <section className="space-y-4 rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6 shadow-xs">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[var(--color-ink-muted)]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[var(--color-ink)]">House Rules & Policies</h2>
              </div>
              <ul className="space-y-2 text-xs text-[var(--color-ink)] list-disc list-inside">
                {pg.rules.map((rule, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {rule}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Location Map Section */}
          <section className="space-y-4 rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6 shadow-xs">
            <h2 className="text-lg font-bold text-[var(--color-ink)]">Location</h2>
            <p className="text-xs text-[var(--color-ink-muted)]">
              {pg.address ? `${pg.address}, ` : ''}
              {pg.city}
            </p>
            <div className="h-72 w-full overflow-hidden rounded-xl">
              <PGMap pgs={[pg]} selectedPGId={pg.id} />
            </div>
          </section>

          {/* Resident Reviews Section */}
          <PGReviewsSection pgId={pg.id} />
        </div>


        {/* Right Col: Quick Summary & Deposit details */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6 shadow-xs space-y-6 sticky top-24">
            <h3 className="text-base font-bold text-[var(--color-ink)]">Booking & Terms</h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--color-rule)]">
                <span className="flex items-center gap-1.5 text-[var(--color-ink-muted)]">
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  Security Deposit
                </span>
                <span className="font-bold text-[var(--color-ink)]">
                  {pg.deposit > 0 ? `₹${pg.deposit.toLocaleString('en-IN')}` : 'Contact for details'}
                </span>
              </div>

              <div className="flex items-center justify-between pb-3 border-b border-[var(--color-rule)]">
                <span className="flex items-center gap-1.5 text-[var(--color-ink-muted)]">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  Notice Period
                </span>
                <span className="font-bold text-[var(--color-ink)]">
                  {pg.noticePeriod || '1 Month'}
                </span>
              </div>

              <div className="flex items-center justify-between pb-3 border-b border-[var(--color-rule)]">
                <span className="text-[var(--color-ink-muted)]">Gender Permitted</span>
                <span className="font-bold text-[var(--color-ink)] capitalize">
                  {genderLabels[pg.gender] || pg.gender}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[var(--color-ink-muted)]">Verification</span>
                <Badge variant={pg.status === 'verified' ? 'success' : 'secondary'} size="sm">
                  {pg.status === 'verified' ? 'Verified' : 'Pending'}
                </Badge>
              </div>
            </div>

            {/* Ratings Breakdown */}
            {pg.ratings && pg.ratings.average > 0 && (
              <div className="pt-4 border-t border-[var(--color-rule)] space-y-2">
                <h4 className="text-xs font-bold text-[var(--color-ink)]">Ratings Breakdown</h4>
                <div className="space-y-1.5 text-xs text-[var(--color-ink-muted)]">
                  <div className="flex justify-between">
                    <span>Cleanliness</span>
                    <span className="font-semibold">{pg.ratings.cleanliness.toFixed(1)} / 5</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Safety</span>
                    <span className="font-semibold">{pg.ratings.safety.toFixed(1)} / 5</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Food Quality</span>
                    <span className="font-semibold">{pg.ratings.foodQuality.toFixed(1)} / 5</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Value for Money</span>
                    <span className="font-semibold">{pg.ratings.valueForMoney.toFixed(1)} / 5</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
