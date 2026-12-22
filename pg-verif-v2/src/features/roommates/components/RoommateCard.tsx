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

export const RoommateCard: React.FC<RoommateCardProps> = ({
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
        bg: 'bg-indigo-50 border-indigo-200 text-indigo-800',
        bar: 'bg-indigo-500',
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
      bg: 'bg-slate-50 border-slate-200 text-slate-700',
      bar: 'bg-slate-400',
      label: 'Low Match',
    };
  };

  const badgeStyle = getScoreBadge(compatibilityScore);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-slate-300 hover:shadow-sm transition-all">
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
                className="h-12 w-12 rounded-full object-cover border border-slate-200"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 font-bold text-base">
                {candidate.name.charAt(0).toUpperCase() || <UserIcon className="h-6 w-6" />}
              </div>
            )}
            <div>
              <h3 className="font-bold text-base text-slate-900 line-clamp-1">
                {candidate.name}
              </h3>
              <p className="text-xs text-slate-500 capitalize">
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
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span className="text-sm font-extrabold">{compatibilityScore}%</span>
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
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
            <Briefcase className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{candidate.occupation}</span>
          </div>
        )}

        {/* Bio */}
        {candidate.bio && (
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed italic">
            "{candidate.bio}"
          </p>
        )}

        {/* Budget & Locations */}
        <div className="rounded-xl bg-slate-50 p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Monthly Budget</span>
            <div className="font-bold text-slate-900 flex items-center gap-0.5">
              <IndianRupee className="h-3 w-3 text-slate-500" />
              <span>
                {candidate.budget.min.toLocaleString('en-IN')} - {candidate.budget.max.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {candidate.preferredLocations && candidate.preferredLocations.length > 0 && (
            <div className="flex items-start gap-1 text-slate-600">
              <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span className="line-clamp-1">{candidate.preferredLocations.join(', ')}</span>
            </div>
          )}
        </div>

        {/* Lifestyle Summary */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Lifestyle
          </span>
          <div className="grid grid-cols-2 gap-1.5 text-xs text-slate-700">
            <div className="flex items-center gap-1.5">
              {candidate.lifestyle.vegetarian ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              ) : (
                <XIcon className="h-3.5 w-3.5 text-slate-300 shrink-0" />
              )}
              <span>Vegetarian</span>
            </div>
            <div className="flex items-center gap-1.5">
              {candidate.lifestyle.smoker ? (
                <Check className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              ) : (
                <XIcon className="h-3.5 w-3.5 text-slate-300 shrink-0" />
              )}
              <span>Smoker friendly</span>
            </div>
            <div className="flex items-center gap-1.5">
              {candidate.lifestyle.petOwner ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              ) : (
                <XIcon className="h-3.5 w-3.5 text-slate-300 shrink-0" />
              )}
              <span>Pet owner/friendly</span>
            </div>
            <div className="flex items-center gap-1.5">
              {candidate.lifestyle.nightOwl ? (
                <Check className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
              ) : (
                <XIcon className="h-3.5 w-3.5 text-slate-300 shrink-0" />
              )}
              <span>Night owl</span>
            </div>
          </div>
        </div>

        {/* Interests */}
        {candidate.interests && candidate.interests.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Interests
            </span>
            <div className="flex flex-wrap gap-1">
              {candidate.interests.slice(0, 4).map((interest) => (
                <span
                  key={interest}
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                >
                  {interest}
                </span>
              ))}
              {candidate.interests.length > 4 && (
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-400">
                  +{candidate.interests.length - 4}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Score breakdown tooltip / footer */}
      {hasCurrentUserProfile && scoreBreakdown && (
        <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between">
          <span>Budget: {scoreBreakdown.budgetScore}/30</span>
          <span>Location: {scoreBreakdown.locationScore}/20</span>
          <span>Habits: {scoreBreakdown.lifestyleScore}/30</span>
          <span>Interests: {scoreBreakdown.interestsScore}/20</span>
        </div>
      )}
    </div>
  );
};
