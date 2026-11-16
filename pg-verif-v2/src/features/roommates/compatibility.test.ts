import { describe, it, expect } from 'vitest';
import { calculateCompatibilityScore } from './compatibility';
import type { RoommateProfile } from './types';

const baseProfile: RoommateProfile = {
  id: 'user1',
  userId: 'user1',
  name: 'Aarav Patel',
  age: 24,
  gender: 'male',
  occupation: 'Frontend Dev',
  bio: 'Clean and quiet professional',
  budget: { min: 8000, max: 15000 },
  preferredLocations: ['Koramangala', 'HSR Layout'],
  lifestyle: {
    smoker: false,
    vegetarian: true,
    petOwner: false,
    nightOwl: false,
  },
  interests: ['Coding', 'Cricket', 'Movies'],
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
};

describe('calculateCompatibilityScore', () => {
  it('gives 100% total score when profiles are identical', () => {
    const candidate: RoommateProfile = { ...baseProfile, id: 'user2', userId: 'user2' };
    const score = calculateCompatibilityScore(baseProfile, candidate);

    expect(score.budgetScore).toBe(30);
    expect(score.locationScore).toBe(20);
    expect(score.lifestyleScore).toBe(30);
    expect(score.interestsScore).toBe(20);
    expect(score.totalScore).toBe(100);
  });

  it('correctly calculates 7.5 points for each lifestyle category match', () => {
    // 0 lifestyle matches: completely opposite habits
    const oppositeLifeCandidate: RoommateProfile = {
      ...baseProfile,
      id: 'user2',
      userId: 'user2',
      lifestyle: {
        smoker: true,
        vegetarian: false,
        petOwner: true,
        nightOwl: true,
      },
    };
    const score0 = calculateCompatibilityScore(baseProfile, oppositeLifeCandidate);
    expect(score0.lifestyleScore).toBe(0);

    // 2 lifestyle matches: smoker (false) + vegetarian (true), opposites on petOwner and nightOwl
    const twoMatchesCandidate: RoommateProfile = {
      ...baseProfile,
      id: 'user3',
      userId: 'user3',
      lifestyle: {
        smoker: false, // match
        vegetarian: true, // match
        petOwner: true, // mismatch
        nightOwl: true, // mismatch
      },
    };
    const score2 = calculateCompatibilityScore(baseProfile, twoMatchesCandidate);
    expect(score2.lifestyleScore).toBe(15);
  });

  it('calculates proportional budget score for overlapping and non-overlapping ranges', () => {
    // Exact match
    const exactCandidate: RoommateProfile = {
      ...baseProfile,
      budget: { min: 8000, max: 15000 },
    };
    expect(calculateCompatibilityScore(baseProfile, exactCandidate).budgetScore).toBe(30);

    // Partial overlap: [10000, 20000] with [8000, 15000]
    // Overlap = 15000 - 10000 = 5000; Union span = 20000 - 8000 = 12000 => (5000/12000)*30 = 12.5
    const partialCandidate: RoommateProfile = {
      ...baseProfile,
      budget: { min: 10000, max: 20000 },
    };
    const partialScore = calculateCompatibilityScore(baseProfile, partialCandidate);
    expect(partialScore.budgetScore).toBe(12.5);

    // No overlap with huge gap: [25000, 35000]
    const distantCandidate: RoommateProfile = {
      ...baseProfile,
      budget: { min: 25000, max: 35000 },
    };
    const distantScore = calculateCompatibilityScore(baseProfile, distantCandidate);
    expect(distantScore.budgetScore).toBe(0);
  });

  it('evaluates location matching case-insensitively', () => {
    const candidate: RoommateProfile = {
      ...baseProfile,
      preferredLocations: ['koramangala', 'indiranagar'],
    };
    const score = calculateCompatibilityScore(baseProfile, candidate);
    // Matches 1 out of user's 2 locations
    expect(score.locationScore).toBeGreaterThan(0);
    expect(score.locationScore).toBeLessThanOrEqual(20);
  });

  it('handles empty locations or interests safely', () => {
    const candidateNoInterests: RoommateProfile = {
      ...baseProfile,
      preferredLocations: [],
      interests: [],
    };
    const score = calculateCompatibilityScore(baseProfile, candidateNoInterests);
    expect(score.locationScore).toBe(0);
    expect(score.interestsScore).toBe(0);
    expect(score.totalScore).toBeLessThanOrEqual(60);
  });
});

describe('Roommate Profile Security & UID Enforcement', () => {
  it('rejects profile creation/update with missing authenticated userId', async () => {
    const { createOrUpdateRoommateProfile } = await import('./roommateProfileService');

    const sampleInput = {
      name: 'Test Name',
      age: 23,
      gender: 'other' as const,
      occupation: 'Job',
      bio: 'Bio text',
      budget: { min: 5000, max: 10000 },
      preferredLocations: [],
      lifestyle: {
        smoker: false,
        vegetarian: true,
        petOwner: false,
        nightOwl: false,
      },
      interests: [],
    };

    await expect(createOrUpdateRoommateProfile('', sampleInput)).rejects.toThrow(
      'Authenticated user ID is required.'
    );

    await expect(createOrUpdateRoommateProfile('   ', sampleInput)).rejects.toThrow(
      'Authenticated user ID is required.'
    );
  });
});

