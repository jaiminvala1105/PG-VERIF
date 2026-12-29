import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  Sparkles,
  Filter,
  ArrowUpDown,
  UserPlus,
} from 'lucide-react';

import { Button, EmptyState, ErrorState, Input, Select } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useAllRoommateProfiles, useMyRoommateProfile } from '../useRoommateProfile';
import { calculateCompatibilityScore } from '../compatibility';
import { RoommateCard } from './RoommateCard';
import type { RoommateMatchResult } from '../types';

export const FindRoommatesPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const currentUserId = user?.uid;

  const { data: myProfile, isLoading: isMyProfileLoading } = useMyRoommateProfile(currentUserId);
  const { data: allProfiles = [], isLoading: isAllLoading, isError, error, refetch: refetchAll } = useAllRoommateProfiles();


  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'match' | 'budget_low' | 'budget_high' | 'newest'>('match');

  // Filter out current user's profile and map compatibility scores
  const candidatesWithScores = useMemo(() => {
    // Exclude current user's profile
    const others = allProfiles.filter(
      (profile) => profile.userId !== currentUserId && profile.id !== currentUserId
    );

    return others.map((candidate) => {
      let compatibilityScore = 0;
      let scoreBreakdown = undefined;

      if (myProfile) {
        const breakdown = calculateCompatibilityScore(myProfile, candidate);
        compatibilityScore = breakdown.totalScore;
        scoreBreakdown = breakdown;
      }

      const matchResult: RoommateMatchResult = {
        ...candidate,
        compatibilityScore,
      };

      return {
        candidate: matchResult,
        scoreBreakdown,
      };
    });
  }, [allProfiles, currentUserId, myProfile]);

  // Apply search, filters, and sorting
  const filteredCandidates = useMemo(() => {
    let result = candidatesWithScores;

    // Search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      result = result.filter(({ candidate }) => {
        const matchName = candidate.name.toLowerCase().includes(term);
        const matchOccupation = candidate.occupation.toLowerCase().includes(term);
        const matchLoc = candidate.preferredLocations?.some((loc) =>
          loc.toLowerCase().includes(term)
        );
        const matchInterests = candidate.interests?.some((i) =>
          i.toLowerCase().includes(term)
        );
        return matchName || matchOccupation || matchLoc || matchInterests;
      });
    }

    // Gender filter
    if (selectedGender !== 'all') {
      result = result.filter(({ candidate }) => candidate.gender === selectedGender);
    }

    // Sorting
    return [...result].sort((a, b) => {
      if (sortBy === 'match') {
        return b.candidate.compatibilityScore - a.candidate.compatibilityScore;
      }
      if (sortBy === 'budget_low') {
        return a.candidate.budget.min - b.candidate.budget.min;
      }
      if (sortBy === 'budget_high') {
        return b.candidate.budget.max - a.candidate.budget.max;
      }
      if (sortBy === 'newest') {
        return new Date(b.candidate.createdAt).getTime() - new Date(a.candidate.createdAt).getTime();
      }
      return 0;
    });
  }, [candidatesWithScores, searchTerm, selectedGender, sortBy]);

  const isLoading = isMyProfileLoading || isAllLoading;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--color-rule)] pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-seal)] bg-[var(--color-seal-tint)] px-2.5 py-1 rounded-full mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Roommate Discovery</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
            Find compatible flatmates
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Match with flatmates by budget, preferred area, and lifestyle.
          </p>
        </div>

        {/* Profile CTA */}
        {isAuthenticated && !myProfile && !isMyProfileLoading && (
          <Link to="/my-roommate-profile">
            <Button variant="primary" size="sm" className="inline-flex items-center gap-1.5">
              <UserPlus className="h-4 w-4" />
              <span>Set up profile</span>
            </Button>
          </Link>
        )}
      </div>

      {/* Reminder banner if user has no profile */}
      {isAuthenticated && !myProfile && !isMyProfileLoading && (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[var(--color-seal-tint)] p-4 border border-[var(--color-seal)]/20 text-xs text-[var(--color-ink)]"
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-[var(--color-seal)] shrink-0" />
            <div>
              <span className="font-semibold">See your match scores</span>
              <p className="text-[var(--color-ink-muted)]">
                Add your budget and lifestyle preferences to unlock compatibility scores.
              </p>
            </div>
          </div>
          <Link to="/my-roommate-profile" className="shrink-0">
            <Button variant="primary" size="sm">
              Set up profile
            </Button>
          </Link>
        </div>
      )}

      {/* Search and Filter Bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 items-center bg-[var(--color-paper-raised)] p-4 rounded-2xl border border-[var(--color-rule)] shadow-xs">
        <div className="sm:col-span-6">
          <Input
            id="roommateSearch"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, area, occupation, or interests..."
            startIcon={<Search className="h-4 w-4" />}
          />
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="genderFilter" className="sr-only">
            Filter by Gender
          </label>
          <Select
            id="genderFilter"
            value={selectedGender}
            onChange={(e) => setSelectedGender(e.target.value)}
            startIcon={<Filter className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            <option value="all">All Genders</option>
            <option value="male">Boys / Male</option>
            <option value="female">Girls / Female</option>
            <option value="other">Other / Non-Binary</option>
          </Select>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="sortFilter" className="sr-only">
            Sort candidates
          </label>
          <Select
            id="sortFilter"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            startIcon={<ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            <option value="match">Highest Match First</option>
            <option value="budget_low">Budget: Low to High</option>
            <option value="budget_high">Budget: High to Low</option>
            <option value="newest">Newest Profiles</option>
          </Select>
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 rounded-2xl bg-[var(--color-paper-sunken)] animate-pulse border border-[var(--color-rule)]" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Failed to load profiles"
          message={error instanceof Error ? error.message : 'Please check your connection and try again.'}
          onRetry={() => refetchAll()}
          retryLabel="Retry"
        />
      ) : filteredCandidates.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6 text-[var(--color-seal)]" aria-hidden="true" />}
          title="No roommates found"
          description={
            searchTerm || selectedGender !== 'all'
              ? 'Try adjusting your search keywords or gender filters to view more profiles.'
              : 'Be the first to list your roommate preferences or check back later!'
          }
          action={
            (searchTerm || selectedGender !== 'all') ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedGender('all');
                }}
              >
                Reset Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCandidates.map(({ candidate, scoreBreakdown }) => (
            <RoommateCard
              key={candidate.id}
              candidate={candidate}
              scoreBreakdown={scoreBreakdown}
              hasCurrentUserProfile={Boolean(myProfile)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
