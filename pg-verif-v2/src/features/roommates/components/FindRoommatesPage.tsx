import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  Sparkles,
  AlertCircle,
  Filter,
  ArrowUpDown,
  UserPlus,
  RefreshCw,
} from 'lucide-react';

import { Button, Input } from '@/components/ui';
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Roommate Discovery</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Find Compatible Roommates
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Discover potential flatmates and compare compatibility scores based on budget, locations, and lifestyles.
          </p>
        </div>

        {/* Profile CTA */}
        {isAuthenticated && !myProfile && !isMyProfileLoading && (
          <Link to="/my-roommate-profile">
            <Button variant="primary" size="sm" className="inline-flex items-center gap-1.5">
              <UserPlus className="h-4 w-4" />
              <span>Create My Profile</span>
            </Button>
          </Link>
        )}
      </div>

      {/* Reminder banner if user has no profile */}
      {isAuthenticated && !myProfile && !isMyProfileLoading && (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-indigo-50/70 p-4 border border-indigo-100 text-xs text-indigo-900"
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-indigo-600 shrink-0" />
            <div>
              <span className="font-bold">Want to see your compatibility match scores?</span>
              <p className="text-slate-600">
                Complete your roommate profile with budget and lifestyle habits to calculate accurate 100-point compatibility scores.
              </p>
            </div>
          </div>
          <Link to="/my-roommate-profile" className="shrink-0">
            <Button variant="primary" size="sm">
              Complete Profile
            </Button>
          </Link>
        </div>
      )}

      {/* Search and Filter Bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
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
          <div className="flex items-center gap-1.5 border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white">
            <Filter className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <select
              id="genderFilter"
              value={selectedGender}
              onChange={(e) => setSelectedGender(e.target.value)}
              className="w-full text-xs text-slate-800 bg-transparent focus:outline-none"
            >
              <option value="all">All Genders</option>
              <option value="male">Boys / Male</option>
              <option value="female">Girls / Female</option>
              <option value="other">Other / Non-Binary</option>
            </select>
          </div>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="sortFilter" className="sr-only">
            Sort candidates
          </label>
          <div className="flex items-center gap-1.5 border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <select
              id="sortFilter"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full text-xs text-slate-800 bg-transparent focus:outline-none"
            >
              <option value="match">Highest Match First</option>
              <option value="budget_low">Budget: Low to High</option>
              <option value="budget_high">Budget: High to Low</option>
              <option value="newest">Newest Profiles</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 rounded-2xl bg-slate-100 animate-pulse border border-slate-200" />
          ))}
        </div>
      ) : isError ? (
        <div className="mx-auto max-w-md py-12 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">Failed to load profiles</h2>
          <p className="mt-1 text-xs text-slate-500">
            {error instanceof Error ? error.message : 'Please check your connection and try again.'}
          </p>
          <div className="mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetchAll()}
              className="gap-2 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </Button>
          </div>
        </div>
      ) : filteredCandidates.length === 0 ? (

        <div className="mx-auto max-w-md py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Users className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900">No roommates found</h3>
          <p className="mt-1 text-xs text-slate-500">
            {searchTerm || selectedGender !== 'all'
              ? 'Try adjusting your search keywords or gender filters to view more profiles.'
              : 'Be the first to list your roommate preferences or check back later!'}
          </p>
          {(searchTerm || selectedGender !== 'all') && (
            <div className="mt-4">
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
            </div>
          )}
        </div>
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
