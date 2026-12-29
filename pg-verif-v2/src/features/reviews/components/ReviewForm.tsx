import React, { useState } from 'react';
import { z } from 'zod';
import { Star, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useCreateReview } from '../useReviews';

const reviewSchema = z.object({
  cleanliness: z.number().min(1, 'Please rate Cleanliness (1-5)').max(5),
  safety: z.number().min(1, 'Please rate Safety (1-5)').max(5),
  foodQuality: z.number().min(1, 'Please rate Food Quality (1-5)').max(5),
  valueForMoney: z.number().min(1, 'Please rate Value for Money (1-5)').max(5),
  comment: z
    .string()
    .min(10, 'Review comment must be at least 10 characters.')
    .max(1000, 'Review comment cannot exceed 1000 characters.'),
  pros: z.string().optional(),
  cons: z.string().optional(),
});

export interface ReviewFormProps {
  pgId: string;
  existingReviewUserIds?: string[];
  onSuccess?: () => void;
}

const StarRatingInput: React.FC<{
  label: string;
  value: number;
  onChange: (val: number) => void;
  disabled?: boolean;
}> = ({ label, value, onChange, disabled }) => {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-xs font-medium text-[var(--color-ink)]">{label}</span>
      <div className="flex gap-1" role="radiogroup" aria-label={`Rating for ${label}`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={disabled}
            onClick={() => onChange(star)}
            className="p-1 text-stone-300 hover:text-amber-400 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-seal)] rounded cursor-pointer transition-colors"
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            aria-checked={value === star}
            role="radio"
          >
            <Star
              className={`h-4 w-4 ${
                star <= value ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
              }`}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export const ReviewForm: React.FC<ReviewFormProps> = ({
  pgId,
  existingReviewUserIds = [],
  onSuccess,
}) => {
  const { user, profile, isAuthenticated } = useAuth();
  const createReviewMutation = useCreateReview(pgId);

  const [cleanliness, setCleanliness] = useState(5);
  const [safety, setSafety] = useState(5);
  const [foodQuality, setFoodQuality] = useState(5);
  const [valueForMoney, setValueForMoney] = useState(5);
  const [comment, setComment] = useState('');
  const [prosText, setProsText] = useState('');
  const [consText, setConsText] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Check if current user has already reviewed
  const hasReviewed = Boolean(user && existingReviewUserIds.includes(user.uid));

  if (!isAuthenticated || !user) {
    return (
      <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-sunken)] p-6 text-center text-xs text-[var(--color-ink-muted)]">
        <p className="font-medium text-[var(--color-ink)]">Have you stayed here?</p>
        <p className="mt-1">Please sign in to your account to submit a review.</p>
      </div>
    );
  }

  if (hasReviewed) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-[var(--color-seal)]/30 bg-[var(--color-seal-tint)]/60 p-4 text-xs text-[var(--color-ink)]">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--color-seal)]" aria-hidden="true" />
        <p className="font-medium">
          You have already submitted a review for this property. One review is permitted per resident.
        </p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validation = reviewSchema.safeParse({
      cleanliness,
      safety,
      foodQuality,
      valueForMoney,
      comment,
      pros: prosText,
      cons: consText,
    });

    if (!validation.success) {
      setFormError(validation.error.issues[0]?.message || 'Please check your inputs.');
      return;
    }


    try {
      await createReviewMutation.mutateAsync({
        pgId,
        userId: user.uid,
        userName: profile?.fullName || user.displayName || 'Resident',
        userAvatar: profile?.photoURL || user.photoURL || undefined,
        cleanliness,
        safety,
        foodQuality,
        valueForMoney,
        comment,
        pros: prosText.split('\n').filter((p) => p.trim().length > 0),
        cons: consText.split('\n').filter((c) => c.trim().length > 0),
      });

      setIsSuccess(true);
      onSuccess?.();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to submit review.');
    }
  };

  if (isSuccess) {
    return (
      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
        <div>
          <p className="font-semibold text-emerald-900">Review Submitted</p>
          <p className="mt-0.5 text-emerald-700">
            Thank you! Your feedback helps other residents make informed decisions.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-5 shadow-xs" noValidate>
      <h3 className="text-sm font-bold text-[var(--color-ink)]">Write a Review</h3>

      {formError && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700" role="alert">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      {/* Category Ratings */}
      <div className="space-y-1 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-sunken)]/60 p-3">
        <StarRatingInput
          label="Cleanliness"
          value={cleanliness}
          onChange={setCleanliness}
          disabled={createReviewMutation.isPending}
        />
        <StarRatingInput
          label="Safety & Security"
          value={safety}
          onChange={setSafety}
          disabled={createReviewMutation.isPending}
        />
        <StarRatingInput
          label="Food Quality"
          value={foodQuality}
          onChange={setFoodQuality}
          disabled={createReviewMutation.isPending}
        />
        <StarRatingInput
          label="Value for Money"
          value={valueForMoney}
          onChange={setValueForMoney}
          disabled={createReviewMutation.isPending}
        />
      </div>

      {/* Comment */}
      <div className="space-y-1 text-left">
        <label htmlFor="review-comment" className="block text-xs font-semibold text-[var(--color-ink)]">
          Your Experience (required)
        </label>
        <textarea
          id="review-comment"
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Describe room condition, management responsiveness, food, amenities..."
          disabled={createReviewMutation.isPending}
          className="w-full rounded-lg border border-[var(--color-rule-strong)] p-2.5 text-xs text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-seal)] focus:outline-none focus:ring-1 focus:ring-indigo-600 disabled:bg-[var(--color-paper-sunken)]"
          required
        />
      </div>

      {/* Pros & Cons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1 text-left">
          <label htmlFor="review-pros" className="block text-xs font-semibold text-[var(--color-ink)]">
            Pros (one per line)
          </label>
          <textarea
            id="review-pros"
            rows={2}
            value={prosText}
            onChange={(e) => setProsText(e.target.value)}
            placeholder="e.g. Spacious balcony, Fast WiFi"
            disabled={createReviewMutation.isPending}
            className="w-full rounded-lg border border-[var(--color-rule-strong)] p-2 text-xs text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-seal)] focus:outline-none focus:ring-1 focus:ring-indigo-600 disabled:bg-[var(--color-paper-sunken)]"
          />
        </div>

        <div className="space-y-1 text-left">
          <label htmlFor="review-cons" className="block text-xs font-semibold text-[var(--color-ink)]">
            Cons (one per line)
          </label>
          <textarea
            id="review-cons"
            rows={2}
            value={consText}
            onChange={(e) => setConsText(e.target.value)}
            placeholder="e.g. Occasional water pressure drops"
            disabled={createReviewMutation.isPending}
            className="w-full rounded-lg border border-[var(--color-rule-strong)] p-2 text-xs text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-seal)] focus:outline-none focus:ring-1 focus:ring-indigo-600 disabled:bg-[var(--color-paper-sunken)]"
          />
        </div>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="sm"
        isLoading={createReviewMutation.isPending}
        className="w-full sm:w-auto"
      >
        Submit Review
      </Button>
    </form>
  );
};
