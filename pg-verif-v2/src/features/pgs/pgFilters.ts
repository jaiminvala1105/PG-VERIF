import type { PG, PGPricing, PGGender, OccupancyType } from './types';

export type PGSortOption = 'price_asc' | 'price_desc' | 'rating_desc' | 'newest';

export interface PGFilterCriteria {
  searchQuery?: string;
  gender?: PGGender;
  hasAc?: boolean;
  hasNonAc?: boolean;
  occupancy?: OccupancyType[];
  minPrice?: number;
  maxPrice?: number;
  amenities?: string[];
}

/**
 * Extracts all valid prices (> 0) from a PG's pricing configuration.
 */
export const getAllPrices = (pricing?: Partial<PGPricing> | null): number[] => {
  if (!pricing) return [];

  const prices: number[] = [];
  const roomTypes: (keyof PGPricing)[] = ['ac', 'nonAc'];
  const sharingTiers: OccupancyType[] = ['sharing1', 'sharing2', 'sharing3', 'sharing4'];

  for (const roomType of roomTypes) {
    const tier = pricing[roomType];
    if (tier && typeof tier === 'object') {
      for (const sharing of sharingTiers) {
        const val = tier[sharing];
        if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
          prices.push(val);
        }
      }
    }
  }

  return prices;
};

/**
 * Calculates the lowest available price for a PG.
 * Falls back to `pg.minPrice` if tier parsing yields no prices.
 */
export const getEffectiveMinPrice = (pg: PG): number => {
  const prices = getAllPrices(pg.pricing);
  if (prices.length > 0) {
    return Math.min(...prices);
  }
  return typeof pg.minPrice === 'number' && Number.isFinite(pg.minPrice) ? pg.minPrice : 0;
};

/**
 * Calculates the highest available price for a PG.
 */
export const getEffectiveMaxPrice = (pg: PG): number => {
  const prices = getAllPrices(pg.pricing);
  if (prices.length > 0) {
    return Math.max(...prices);
  }
  return typeof pg.minPrice === 'number' && Number.isFinite(pg.minPrice) ? pg.minPrice : 0;
};

/**
 * Determines whether a PG has an active AC room tier.
 */
export const hasAcOption = (pricing?: Partial<PGPricing> | null): boolean => {
  if (!pricing?.ac) return false;
  const tiers: OccupancyType[] = ['sharing1', 'sharing2', 'sharing3', 'sharing4'];
  return tiers.some((sharing) => {
    const val = pricing.ac?.[sharing];
    return typeof val === 'number' && Number.isFinite(val) && val > 0;
  });
};

/**
 * Determines whether a PG has an active Non-AC room tier.
 */
export const hasNonAcOption = (pricing?: Partial<PGPricing> | null): boolean => {
  if (!pricing?.nonAc) return false;
  const tiers: OccupancyType[] = ['sharing1', 'sharing2', 'sharing3', 'sharing4'];
  return tiers.some((sharing) => {
    const val = pricing.nonAc?.[sharing];
    return typeof val === 'number' && Number.isFinite(val) && val > 0;
  });
};

/**
 * Checks if a PG offers any of the requested occupancy types.
 */
export const hasAnyOccupancy = (
  pricing: Partial<PGPricing> | null | undefined,
  requestedOccupancies: OccupancyType[]
): boolean => {
  if (!pricing || requestedOccupancies.length === 0) return true;

  const roomTypes: (keyof PGPricing)[] = ['ac', 'nonAc'];

  for (const sharing of requestedOccupancies) {
    for (const roomType of roomTypes) {
      const tier = pricing[roomType];
      const val = tier?.[sharing];
      if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
        return true;
      }
    }
  }

  return false;
};

/**
 * Filters a list of PGs based on structured criteria.
 */
export const filterPGs = (pgs: PG[], criteria: PGFilterCriteria): PG[] => {
  const normalizedQuery = criteria.searchQuery?.trim().toLowerCase();

  return pgs.filter((pg) => {
    // 1. Text search on name, city, address
    if (normalizedQuery) {
      const name = (pg.name || '').toLowerCase();
      const city = (pg.city || '').toLowerCase();
      const address = (pg.address || '').toLowerCase();

      const matchesSearch =
        name.includes(normalizedQuery) ||
        city.includes(normalizedQuery) ||
        address.includes(normalizedQuery);

      if (!matchesSearch) return false;
    }

    // 2. Gender
    if (criteria.gender && pg.gender !== criteria.gender) {
      return false;
    }

    // 3. AC requirement
    if (criteria.hasAc && !hasAcOption(pg.pricing)) {
      return false;
    }

    // 4. Non-AC requirement
    if (criteria.hasNonAc && !hasNonAcOption(pg.pricing)) {
      return false;
    }

    // 5. Occupancy type (sharing1 - sharing4)
    if (criteria.occupancy && criteria.occupancy.length > 0) {
      if (!hasAnyOccupancy(pg.pricing, criteria.occupancy)) {
        return false;
      }
    }

    // 6. Minimum price
    const minPrice = getEffectiveMinPrice(pg);
    if (typeof criteria.minPrice === 'number' && Number.isFinite(criteria.minPrice)) {
      // If the lowest price is below requested minimum or max available is less than minimum
      const maxPrice = getEffectiveMaxPrice(pg);
      if (maxPrice < criteria.minPrice) {
        return false;
      }
    }

    // 7. Maximum price
    if (typeof criteria.maxPrice === 'number' && Number.isFinite(criteria.maxPrice)) {
      if (minPrice > criteria.maxPrice) {
        return false;
      }
    }

    // 8. Amenities (AND logic using exact trimmed case-insensitive match)
    if (criteria.amenities && criteria.amenities.length > 0) {
      const pgAmenitiesSet = new Set((pg.amenities || []).map((a) => a.trim().toLowerCase()));
      const hasAllAmenities = criteria.amenities.every((amenity) =>
        pgAmenitiesSet.has(amenity.trim().toLowerCase())
      );
      if (!hasAllAmenities) {
        return false;
      }
    }

    return true;
  });
};

/**
 * Sorts an array of PGs. Returns a new sorted array.
 */
export const sortPGs = (pgs: PG[], sortBy: PGSortOption = 'newest'): PG[] => {
  return [...pgs].sort((a, b) => {
    switch (sortBy) {
      case 'price_asc': {
        const priceA = getEffectiveMinPrice(a);
        const priceB = getEffectiveMinPrice(b);
        return priceA - priceB;
      }
      case 'price_desc': {
        const priceA = getEffectiveMaxPrice(a);
        const priceB = getEffectiveMaxPrice(b);
        return priceB - priceA;
      }
      case 'rating_desc': {
        const ratingA = a.ratings?.average ?? 0;
        const ratingB = b.ratings?.average ?? 0;
        if (ratingB !== ratingA) {
          return ratingB - ratingA;
        }
        return (b.ratings?.totalReviews ?? 0) - (a.ratings?.totalReviews ?? 0);
      }
      case 'newest':
      default: {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      }
    }
  });
};
