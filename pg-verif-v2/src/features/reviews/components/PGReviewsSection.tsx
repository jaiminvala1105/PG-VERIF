import React from 'react';
import { Star, ShieldCheck, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';
import { Badge, Skeleton } from '@/components/ui';
import { usePGReviews } from '../useReviews';
import { ReviewForm } from './ReviewForm';
import type { Review } from '../types';

export interface PGReviewsSectionProps {
  pgId: string;
}

const ReviewItem: React.FC<{ review: Review }> = ({ review }) => {
  const formattedDate = new Date(review.createdAt).toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <article className="space-y-3 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {review.userAvatar ? (
            <img
              src={review.userAvatar}
              alt={review.userName}
              width={36}
              height={36}
              loading="lazy"
              decoding="async"
              className="h-9 w-9 rounded-full object-cover border border-[var(--color-rule)]"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-seal-tint)] font-bold text-xs text-[var(--color-seal-hover)] border border-[var(--color-seal)]/20">
              {review.userName.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-[var(--color-ink)]">{review.userName}</h4>
              {review.verifiedTenant && (
                <Badge variant="success" size="sm">
                  <ShieldCheck className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                  <span>Verified Tenant</span>
                </Badge>
              )}
            </div>
            <time className="text-[11px] text-[var(--color-ink-muted)]" dateTime={review.createdAt}>
              {formattedDate}
            </time>
          </div>
        </div>

        {/* Overall Rating Pill */}
        <div className="flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-xs font-bold text-amber-800 border border-amber-200">
          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
          <span>{review.rating.overall.toFixed(1)}</span>
        </div>
      </div>

      {/* Category Ratings Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-lg bg-[var(--color-paper-sunken)] p-2.5 text-[11px] text-[var(--color-ink-muted)] border border-[var(--color-rule)]">
        <div>
          Cleanliness: <strong className="text-[var(--color-ink)]">{review.rating.cleanliness}/5</strong>
        </div>
        <div>
          Safety: <strong className="text-[var(--color-ink)]">{review.rating.safety}/5</strong>
        </div>
        <div>
          Food: <strong className="text-[var(--color-ink)]">{review.rating.foodQuality}/5</strong>
        </div>
        <div>
          Value: <strong className="text-[var(--color-ink)]">{review.rating.valueForMoney}/5</strong>
        </div>
      </div>

      {/* Comment */}
      <p className="text-xs leading-relaxed text-[var(--color-ink)] whitespace-pre-line">{review.comment}</p>

      {/* Pros & Cons */}
      {(review.pros.length > 0 || review.cons.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
          {review.pros.length > 0 && (
            <div className="space-y-1">
              <span className="flex items-center gap-1 font-semibold text-emerald-700 text-[11px]">
                <ThumbsUp className="h-3 w-3" aria-hidden="true" />
                <span>Pros</span>
              </span>
              <ul className="list-disc list-inside space-y-0.5 text-[var(--color-ink-muted)] text-[11px]">
                {review.pros.map((p, idx) => (
                  <li key={idx}>{p}</li>
                ))}
              </ul>
            </div>
          )}
          {review.cons.length > 0 && (
            <div className="space-y-1">
              <span className="flex items-center gap-1 font-semibold text-rose-700 text-[11px]">
                <ThumbsDown className="h-3 w-3" aria-hidden="true" />
                <span>Cons</span>
              </span>
              <ul className="list-disc list-inside space-y-0.5 text-[var(--color-ink-muted)] text-[11px]">
                {review.cons.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
};

export const PGReviewsSection: React.FC<PGReviewsSectionProps> = ({ pgId }) => {
  const { data: reviews = [], isLoading, isError, error } = usePGReviews(pgId);

  // Compute distribution & overall averages
  const totalReviews = reviews.length;
  const overallAvg =
    totalReviews > 0
      ? (reviews.reduce((acc, r) => acc + r.rating.overall, 0) / totalReviews).toFixed(1)
      : null;

  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => Math.round(r.rating.overall) === star).length;
    const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
    return { star, count, percentage };
  });

  const existingReviewUserIds = reviews.map((r) => r.userId);

  return (
    <section className="space-y-6 rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6 shadow-xs" aria-label="Tenant Reviews">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--color-rule)] pb-4">
        <div>
          <h2 className="text-lg font-bold text-[var(--color-ink)]">Resident Reviews</h2>
          <p className="text-xs text-[var(--color-ink-muted)]">
            Authentic feedback from verified residents and tenants
          </p>
        </div>

        {overallAvg && (
          <div className="flex items-center gap-2">
            <span className="text-3xl font-extrabold text-[var(--color-ink)]">{overallAvg}</span>
            <div>
              <div className="flex items-center text-amber-500">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= Math.round(Number(overallAvg)) ? 'fill-amber-400' : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-[var(--color-ink-muted)]">
                {totalReviews} verified {totalReviews === 1 ? 'review' : 'reviews'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Ratings Distribution Bar */}
      {totalReviews > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 rounded-xl bg-[var(--color-paper-sunken)] p-4 border border-[var(--color-rule)]">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--color-ink)]">Rating Distribution</span>
            {distribution.map(({ star, count, percentage }) => (
              <div key={star} className="flex items-center gap-2 text-[11px] text-[var(--color-ink-muted)]">
                <span className="w-12">{star} Stars</span>
                <div className="h-2 flex-1 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="w-6 text-right font-medium text-[var(--color-ink-muted)]">{count}</span>
              </div>
            ))}
          </div>

          {/* Average Subcategory Metrics */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[var(--color-ink)]">Category Averages</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-[var(--color-paper-raised)] p-2.5 border border-[var(--color-rule)]/80">
                <span className="text-[var(--color-ink-muted)] text-[11px]">Cleanliness</span>
                <div className="font-bold text-[var(--color-ink)] mt-0.5">
                  {(reviews.reduce((acc, r) => acc + r.rating.cleanliness, 0) / totalReviews).toFixed(1)} / 5
                </div>
              </div>
              <div className="rounded-lg bg-[var(--color-paper-raised)] p-2.5 border border-[var(--color-rule)]/80">
                <span className="text-[var(--color-ink-muted)] text-[11px]">Safety</span>
                <div className="font-bold text-[var(--color-ink)] mt-0.5">
                  {(reviews.reduce((acc, r) => acc + r.rating.safety, 0) / totalReviews).toFixed(1)} / 5
                </div>
              </div>
              <div className="rounded-lg bg-[var(--color-paper-raised)] p-2.5 border border-[var(--color-rule)]/80">
                <span className="text-[var(--color-ink-muted)] text-[11px]">Food Quality</span>
                <div className="font-bold text-[var(--color-ink)] mt-0.5">
                  {(reviews.reduce((acc, r) => acc + r.rating.foodQuality, 0) / totalReviews).toFixed(1)} / 5
                </div>
              </div>
              <div className="rounded-lg bg-[var(--color-paper-raised)] p-2.5 border border-[var(--color-rule)]/80">
                <span className="text-[var(--color-ink-muted)] text-[11px]">Value for Money</span>
                <div className="font-bold text-[var(--color-ink)] mt-0.5">
                  {(reviews.reduce((acc, r) => acc + r.rating.valueForMoney, 0) / totalReviews).toFixed(1)} / 5
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Write a Review Section */}
      <ReviewForm pgId={pgId} existingReviewUserIds={existingReviewUserIds} />

      {/* Reviews List */}
      <div className="space-y-4 pt-2">
        <h3 className="text-sm font-bold text-[var(--color-ink)]">
          All Reviews ({totalReviews})
        </h3>

        {isLoading && (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="rounded-xl border border-[var(--color-rule)] p-4 space-y-3">
                <div className="flex gap-3">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="space-y-1.5 flex-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
                <Skeleton className="h-12 w-full rounded-md" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && isError && (
          <p className="text-xs text-rose-600">
            {error?.message || 'Failed to load reviews for this accommodation.'}
          </p>
        )}

        {!isLoading && !isError && reviews.length === 0 && (
          <div className="rounded-xl border border-dashed border-[var(--color-rule)] p-8 text-center text-xs text-[var(--color-ink-muted)]">
            <MessageSquare className="mx-auto h-6 w-6 text-[var(--color-ink-muted)] mb-2" aria-hidden="true" />
            <p className="font-medium text-[var(--color-ink)]">No reviews yet</p>
            <p className="mt-1">Be the first resident to leave a review for this property.</p>
          </div>
        )}

        {!isLoading && !isError && reviews.length > 0 && (
          <div className="space-y-4">
            {reviews.map((review) => (
              <ReviewItem key={review.id} review={review} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
