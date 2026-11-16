import type { RoommateProfile } from './types';

export interface CompatibilityScoreBreakdown {
  budgetScore: number; // Max 30
  locationScore: number; // Max 20
  lifestyleScore: number; // Max 30 (4 items @ 7.5 each)
  interestsScore: number; // Max 20
  totalScore: number; // Max 100
}

/**
 * Calculates compatibility score between two roommate profiles based on a 100-point model:
 * - Budget: 30 points (based on overlap of [min, max] budget ranges)
 * - Preferred Locations: 20 points (Jaccard similarity on case-insensitive location tokens)
 * - Lifestyle: 30 points (4 lifestyle traits, each worth 7.5 points)
 *   - Smoker match: 7.5
 *   - Vegetarian match: 7.5
 *   - Pet owner match: 7.5
 *   - Night owl match: 7.5
 * - Interests: 20 points (Jaccard similarity on case-insensitive interests)
 */
export function calculateCompatibilityScore(
  userProfile: RoommateProfile,
  candidateProfile: RoommateProfile
): CompatibilityScoreBreakdown {
  // 1. Budget Score (30 pts)
  const uMin = Math.min(userProfile.budget.min, userProfile.budget.max);
  const uMax = Math.max(userProfile.budget.min, userProfile.budget.max);
  const cMin = Math.min(candidateProfile.budget.min, candidateProfile.budget.max);
  const cMax = Math.max(candidateProfile.budget.min, candidateProfile.budget.max);

  const overlapMin = Math.max(uMin, cMin);
  const overlapMax = Math.min(uMax, cMax);
  const overlap = Math.max(0, overlapMax - overlapMin);

  let budgetScore = 0;
  if (overlap > 0) {
    const unionSpan = Math.max(uMax, cMax) - Math.min(uMin, cMin);
    budgetScore = unionSpan > 0 ? (overlap / unionSpan) * 30 : 30;
  } else {
    // Gap penalty: proportional closeness if budget gap is within 5000
    const gap = Math.max(0, Math.max(uMin, cMin) - Math.min(uMax, cMax));
    if (gap <= 5000) {
      budgetScore = Math.max(0, (1 - gap / 5000) * 10);
    }
  }

  // 2. Preferred Locations Score (20 pts)
  const normalize = (items: string[]) =>
    items
      .map((i) => i.trim().toLowerCase())
      .filter((i) => i.length > 0);

  const uLocs = new Set(normalize(userProfile.preferredLocations || []));
  const cLocs = new Set(normalize(candidateProfile.preferredLocations || []));

  let locationScore = 0;
  if (uLocs.size > 0 && cLocs.size > 0) {
    let intersectionCount = 0;
    uLocs.forEach((loc) => {
      // Check exact match or substring match (e.g., 'koramangala' matches 'koramangala 4th block')
      const matches = Array.from(cLocs).some(
        (cLoc) => cLoc === loc || cLoc.includes(loc) || loc.includes(cLoc)
      );
      if (matches) intersectionCount++;
    });

    const unionCount = new Set([...Array.from(uLocs), ...Array.from(cLocs)]).size;
    const similarity = unionCount > 0 ? Math.min(1, intersectionCount / Math.min(uLocs.size, cLocs.size)) : 0;
    locationScore = similarity * 20;
  }

  // 3. Lifestyle Score (30 pts - 7.5 per matched category)
  let lifestyleScore = 0;
  const uLife = userProfile.lifestyle;
  const cLife = candidateProfile.lifestyle;

  if (Boolean(uLife.smoker) === Boolean(cLife.smoker)) {
    lifestyleScore += 7.5;
  }
  if (Boolean(uLife.vegetarian) === Boolean(cLife.vegetarian)) {
    lifestyleScore += 7.5;
  }
  if (Boolean(uLife.petOwner) === Boolean(cLife.petOwner)) {
    lifestyleScore += 7.5;
  }
  if (Boolean(uLife.nightOwl) === Boolean(cLife.nightOwl)) {
    lifestyleScore += 7.5;
  }

  // 4. Interests Score (20 pts)
  const uInterests = new Set(normalize(userProfile.interests || []));
  const cInterests = new Set(normalize(candidateProfile.interests || []));

  let interestsScore = 0;
  if (uInterests.size > 0 && cInterests.size > 0) {
    let intersectionCount = 0;
    uInterests.forEach((interest) => {
      const matches = Array.from(cInterests).some(
        (cInt) => cInt === interest || cInt.includes(interest) || interest.includes(cInt)
      );
      if (matches) intersectionCount++;
    });

    const minSize = Math.min(uInterests.size, cInterests.size);
    const similarity = minSize > 0 ? Math.min(1, intersectionCount / minSize) : 0;
    interestsScore = similarity * 20;
  }

  const rawTotal = budgetScore + locationScore + lifestyleScore + interestsScore;
  const totalScore = Math.min(100, Math.max(0, Math.round(rawTotal)));

  return {
    budgetScore: Math.round(budgetScore * 10) / 10,
    locationScore: Math.round(locationScore * 10) / 10,
    lifestyleScore: Math.round(lifestyleScore * 10) / 10,
    interestsScore: Math.round(interestsScore * 10) / 10,
    totalScore,
  };
}
