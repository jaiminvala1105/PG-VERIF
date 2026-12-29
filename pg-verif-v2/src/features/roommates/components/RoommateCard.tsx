import React from 'react';
import {
  MapPin,
  Briefcase,
  IndianRupee,
  Check,
  X as XIcon,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { Badge } from '@/components/ui';
import type { RoommateMatchResult } from '../types';
import type { CompatibilityScoreBreakdown } from '../compatibility';

export interface RoommateCardProps {
  candidate: RoommateMatchResult;
  scoreBreakdown?: CompatibilityScoreBreakdown;
  hasCurrentUserProfile: boolean;
}

export const RoommateCard: React.FC<RoommateCardProps> = React.memo(({
  candidate,
  scoreBreakdown,
  hasCurrentUserProfile,
}) => {
  const { compatibilityScore } = candidate;

  // Compatibility badge color scheme
  const getScoreBadge = (score: number) => {
    if (score >= 80) {
      return {
        bg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
        bar: 'bg-emerald-500',
        label: 'Great Match',
      };
    }
    if (score >= 60) {
      return {
        bg: 'bg-[var(--color-seal-tint)] border-[var(--color-seal)]/30 text-[var(--color-seal-hover)]',
        bar: 'bg-[var(--color-seal-tint)]0',
        label: 'Good Match',
      };
    }
    if (score >= 40) {
      return {
        bg: 'bg-amber-50 border-amber-200 text-amber-800',
        bar: 'bg-amber-500',
        label: 'Moderate Match',
      };
    }
    return {
      bg: 'bg-[var(--color-paper-sunken)] border-[var(--color-rule)] text-[var(--color-ink)]',
      bar: 'bg-slate-400',
      label: 'Low Match',
    };
  };

  const badgeStyle = getScoreBadge(compatibilityScore);

  return (
    <div className="card-vis flex flex-col justify-between rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-5 transition-colors duration-150 hover:border-[var(--color-rule-strong)]">
      <div className="space-y-4">
        {/* Header with Avatar, Name, and Match Score */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {candidate.profileImage ? (
              <img
                src={candidate.profileImage}
                alt={candidate.name}
                width={48}
                height={48}
                loading="lazy"
                decoding="async"
                className="img-framed h-12 w-12 rounded-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-seal-tint)] text-[var(--color-seal)] font-bold text-base">
                {candidate.name.charAt(0).toUpperCase() || <UserIcon className="h-6 w-6" />}
              </div>
            )}
            <div>
              <h3 className="font-semibold text-base text-[var(--color-ink)] line-clamp-1">
                {candidate.name}
              </h3>
              <p className="text-xs text-[var(--color-ink-muted)] capitalize">
                {candidate.age} yrs • {candidate.gender}
              </p>
            </div>
          </div>

          {/* Compatibility Score Pill */}
          {hasCurrentUserProfile ? (
            <div
              className={`flex flex-col items-end rounded-xl border px-3 py-1.5 ${badgeStyle.bg}`}
              aria-label={`Compatibility: ${compatibilityScore} percent`}
            >
              <div className="flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-[var(--color-seal)]" />
                <span className="text-sm font-semibold tabular-nums">{compatibilityScore}%</span>
              </div>
              <span className="text-[10px] font-semibold tracking-wide uppercase">
                {badgeStyle.label}
              </span>
            </div>
          ) : (
            <Badge variant="secondary" size="sm">
              Create profile to match
            </Badge>
          )}
        </div>

        {/* Occupation */}
        {candidate.occupation && (
          <div className="flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)] font-medium">
            <Briefcase className="h-3.5 w-3.5 text-[var(--color-ink-muted)] shrink-0" />
            <span className="truncate">{candidate.occupation}</span>
          </div>
        )}

        {/* Bio */}
        {candidate.bio && (
          <p className="text-xs text-[var(--color-ink-muted)] line-clamp-2 leading-relaxed italic">
            "{candidate.bio}"
          </p>
        )}

        {/* Budget & Locations */}
        <div className="rounded-xl bg-[var(--color-paper-sunken)] p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[var(--color-ink-muted)]">Monthly Budget</span>
            <div className="font-bold text-[var(--color-ink)] flex items-center gap-0.5">
              <IndianRupee className="h-3 w-3 text-[var(--color-ink-muted)]" />
              <span>
                {candidate.budget.min.toLocaleString('en-IN')} - {candidate.budget.max.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {candidate.preferredLocations && candidate.preferredLocations.length > 0 && (
            <div className="flex items-start gap-1 text-[var(--color-ink-muted)]">
              <MapPin className="h-3.5 w-3.5 text-[var(--color-ink-muted)] shrink-0 mt-0.5" />
              <span className="line-clamp-1">{candidate.preferredLocations.join(', ')}</span>
            </div>
          )}
        </div>

        {/* Lifestyle Summary */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-[var(--color-ink-muted)] uppercase tracking-wider">
            Lifestyle
          </span>
          <div className="grid grid-cols-2 gap-1.5 text-xs text-[var(--color-ink)]">
            <div className="flex items-center gap-1.5">
              {candidate.lifestyle.vegetarian ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              ) : (
                <XIcon className="h-3.5 w-3.5 text-stone-300 shrink-0" />
              )}
              <span>Vegetarian</span>
            </div>
            <div className="flex items-center gap-1.5">
              {candidate.lifestyle.smoker ? (
                <Check className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              ) : (
                <XIcon className="h-3.5 w-3.5 text-stone-300 shrink-0" />
              )}
              <span>Smoker friendly</span>
            </div>
            <div className="flex items-center gap-1.5">
              {candidate.lifestyle.petOwner ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              ) : (
                <XIcon className="h-3.5 w-3.5 text-stone-300 shrink-0" />
              )}
              <span>Pet owner/friendly</span>
            </div>
            <div className="flex items-center gap-1.5">
              {candidate.lifestyle.nightOwl ? (
                <Check className="h-3.5 w-3.5 text-[var(--color-seal)] shrink-0" />
              ) : (
                <XIcon className="h-3.5 w-3.5 text-stone-300 shrink-0" />
              )}
              <span>Night owl</span>
            </div>
          </div>
        </div>

        {/* Interests */}
        {candidate.interests && candidate.interests.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-[var(--color-ink-muted)] uppercase tracking-wider">
              Interests
            </span>
            <div className="flex flex-wrap gap-1">
              {candidate.interests.slice(0, 4).map((interest) => (
                <span
                  key={interest}
                  className="rounded-md bg-[var(--color-paper-sunken)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-ink-muted)]"
                >
                  {interest}
                </span>
              ))}
              {candidate.interests.length > 4 && (
                <span className="rounded-md bg-[var(--color-paper-sunken)] px-1.5 py-0.5 text-[11px] text-[var(--color-ink-muted)]">
                  +{candidate.interests.length - 4}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Score breakdown tooltip / footer */}
      {hasCurrentUserProfile && scoreBreakdown && (
        <div className="mt-4 pt-3 border-t border-[var(--color-rule)] text-[11px] text-[var(--color-ink-muted)] flex justify-between">
          <span>Budget: {scoreBreakdown.budgetScore}/30</span>
          <span>Location: {scoreBreakdown.locationScore}/20</span>
          <span>Habits: {scoreBreakdown.lifestyleScore}/30</span>
          <span>Interests: {scoreBreakdown.interestsScore}/20</span>
        </div>
      )}
    </div>
  );
});

RoommateCard.displayName = 'RoommateCard';
