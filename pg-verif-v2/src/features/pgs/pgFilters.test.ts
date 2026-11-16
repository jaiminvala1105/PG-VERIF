import { describe, it, expect } from 'vitest';
import type { PG } from './types';
import {
  getAllPrices,
  getEffectiveMinPrice,
  getEffectiveMaxPrice,
  hasAcOption,
  hasNonAcOption,
  filterPGs,
  sortPGs,
} from './pgFilters';

const createMockPG = (overrides: Partial<PG>): PG => ({
  id: overrides.id || 'pg-1',
  name: overrides.name || 'Sample Residency',
  city: overrides.city || 'Bangalore',
  address: overrides.address || 'Koramangala 4th Block',
  location: overrides.location || { lat: 12.9352, lng: 77.6245 },
  gender: overrides.gender || 'male',
  pricing: overrides.pricing || {
    ac: { sharing1: 12000, sharing2: 9000, sharing3: null, sharing4: null },
    nonAc: { sharing1: 10000, sharing2: 7000, sharing3: 5500, sharing4: null },
  },
  minPrice: overrides.minPrice ?? 5500,
  deposit: overrides.deposit ?? 10000,
  noticePeriod: overrides.noticePeriod || '1 month',
  amenities: overrides.amenities || ['WiFi', 'Power Backup', 'Geyser', 'CCTV'],
  images: overrides.images || [],
  rules: overrides.rules || [],
  food: overrides.food || { available: true, type: 'both' },
  ratings: overrides.ratings || {
    average: 4.2,
    totalReviews: 10,
    cleanliness: 4.0,
    safety: 4.5,
    foodQuality: 4.0,
    valueForMoney: 4.3,
  },
  pendingComplaintsCount: overrides.pendingComplaintsCount ?? 0,
  status: overrides.status || 'verified',
  ownerId: overrides.ownerId || 'owner-1',
  contactPhone: overrides.contactPhone || '9876543210',
  contactEmail: overrides.contactEmail || 'sample@example.com',
  createdAt: overrides.createdAt || '2026-01-01T00:00:00.000Z',
  updatedAt: overrides.updatedAt || '2026-01-02T00:00:00.000Z',
});

describe('PG Pricing Calculations', () => {
  it('extracts all non-null, positive prices from AC and Non-AC tiers', () => {
    const pg = createMockPG({});
    const prices = getAllPrices(pg.pricing);
    expect(prices).toEqual([12000, 9000, 10000, 7000, 5500]);
  });

  it('computes effective min price dynamically without hardcoded limits', () => {
    const pg = createMockPG({});
    expect(getEffectiveMinPrice(pg)).toBe(5500);
    expect(getEffectiveMaxPrice(pg)).toBe(12000);
  });

  it('safely falls back to minPrice when tiers are missing or null', () => {
    const pg = createMockPG({
      pricing: {
        ac: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
        nonAc: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
      },
      minPrice: 6500,
    });
    expect(getEffectiveMinPrice(pg)).toBe(6500);
    expect(getEffectiveMaxPrice(pg)).toBe(6500);
  });

  it('detects AC and Non-AC availability correctly', () => {
    const acOnly = createMockPG({
      pricing: {
        ac: { sharing1: 15000, sharing2: null, sharing3: null, sharing4: null },
        nonAc: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
      },
    });
    expect(hasAcOption(acOnly.pricing)).toBe(true);
    expect(hasNonAcOption(acOnly.pricing)).toBe(false);

    const nonAcOnly = createMockPG({
      pricing: {
        ac: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
        nonAc: { sharing1: 8000, sharing2: null, sharing3: null, sharing4: null },
      },
    });
    expect(hasAcOption(nonAcOnly.pricing)).toBe(false);
    expect(hasNonAcOption(nonAcOnly.pricing)).toBe(true);
  });
});

describe('PG Filtering', () => {
  const pgs: PG[] = [
    createMockPG({
      id: '1',
      name: 'Stanza Living Montreal',
      city: 'Bangalore',
      address: 'Indiranagar 100ft road',
      gender: 'female',
      amenities: ['WiFi', 'Power Backup', 'AC', 'Gym'],
      pricing: {
        ac: { sharing1: 18000, sharing2: 14000, sharing3: null, sharing4: null },
        nonAc: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
      },
    }),
    createMockPG({
      id: '2',
      name: 'Zolo Cyber Stay',
      city: 'Hyderabad',
      address: 'Madhapur near Metro',
      gender: 'male',
      amenities: ['WiFi', 'Power Backup', 'Laundry'],
      pricing: {
        ac: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
        nonAc: { sharing1: 9000, sharing2: 7000, sharing3: 5000, sharing4: null },
      },
    }),
    createMockPG({
      id: '3',
      name: 'Co-Living Nest',
      city: 'Bangalore',
      address: 'Whitefield ITPL',
      gender: 'unisex',
      amenities: ['WiFi', 'Gym', 'Laundry', 'Power Backup'],
      pricing: {
        ac: { sharing1: 16000, sharing2: 12000, sharing3: null, sharing4: null },
        nonAc: { sharing1: 11000, sharing2: 8500, sharing3: null, sharing4: 6000 },
      },
    }),
  ];

  it('filters by search query matching name, city, or address', () => {
    const byName = filterPGs(pgs, { searchQuery: 'montreal' });
    expect(byName.map((p) => p.id)).toEqual(['1']);

    const byCity = filterPGs(pgs, { searchQuery: 'Bangalore' });
    expect(byCity.map((p) => p.id)).toEqual(['1', '3']);

    const byAddress = filterPGs(pgs, { searchQuery: 'madhapur' });
    expect(byAddress.map((p) => p.id)).toEqual(['2']);
  });

  it('filters by gender', () => {
    const femaleOnly = filterPGs(pgs, { gender: 'female' });
    expect(femaleOnly.map((p) => p.id)).toEqual(['1']);

    const maleOnly = filterPGs(pgs, { gender: 'male' });
    expect(maleOnly.map((p) => p.id)).toEqual(['2']);
  });

  it('filters by AC and Non-AC availability', () => {
    const acOnly = filterPGs(pgs, { hasAc: true });
    expect(acOnly.map((p) => p.id)).toEqual(['1', '3']);

    const nonAcOnly = filterPGs(pgs, { hasNonAc: true });
    expect(nonAcOnly.map((p) => p.id)).toEqual(['2', '3']);
  });

  it('filters by occupancy type', () => {
    const fourSharing = filterPGs(pgs, { occupancy: ['sharing4'] });
    expect(fourSharing.map((p) => p.id)).toEqual(['3']);

    const threeSharing = filterPGs(pgs, { occupancy: ['sharing3'] });
    expect(threeSharing.map((p) => p.id)).toEqual(['2']);
  });

  it('filters by price range', () => {
    // Under 8000 max price
    const budget = filterPGs(pgs, { maxPrice: 8000 });
    expect(budget.map((p) => p.id)).toEqual(['2', '3']);

    // Minimum budget of 15000 (must offer at least one room costing 15000 or more)
    const premium = filterPGs(pgs, { minPrice: 15000 });
    expect(premium.map((p) => p.id)).toEqual(['1', '3']);
  });

  it('filters by amenities using strict AND logic', () => {
    // Both Gym AND Laundry
    const gymAndLaundry = filterPGs(pgs, { amenities: ['Gym', 'Laundry'] });
    expect(gymAndLaundry.map((p) => p.id)).toEqual(['3']);

    // WiFi is present in all
    const wifi = filterPGs(pgs, { amenities: ['WiFi'] });
    expect(wifi.length).toBe(3);

    // Non-existent amenity
    const swimmingPool = filterPGs(pgs, { amenities: ['Swimming Pool'] });
    expect(swimmingPool.length).toBe(0);
  });
});

describe('PG Sorting', () => {
  const pgs: PG[] = [
    createMockPG({
      id: '1',
      name: 'Mid Range',
      minPrice: 8000,
      pricing: {
        ac: { sharing1: 12000, sharing2: null, sharing3: null, sharing4: null },
        nonAc: { sharing1: 8000, sharing2: null, sharing3: null, sharing4: null },
      },
      ratings: { average: 4.8, totalReviews: 20, cleanliness: 5, safety: 5, foodQuality: 5, valueForMoney: 5 },
      createdAt: '2026-01-01T00:00:00.000Z',
    }),
    createMockPG({
      id: '2',
      name: 'Budget Stay',
      minPrice: 4000,
      pricing: {
        ac: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
        nonAc: { sharing1: 6000, sharing2: 4000, sharing3: null, sharing4: null },
      },
      ratings: { average: 3.9, totalReviews: 5, cleanliness: 4, safety: 4, foodQuality: 3, valueForMoney: 4 },
      createdAt: '2026-03-01T00:00:00.000Z',
    }),
    createMockPG({
      id: '3',
      name: 'Luxury Villa',
      minPrice: 18000,
      pricing: {
        ac: { sharing1: 25000, sharing2: 18000, sharing3: null, sharing4: null },
        nonAc: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
      },
      ratings: { average: 4.5, totalReviews: 50, cleanliness: 5, safety: 5, foodQuality: 4, valueForMoney: 4 },
      createdAt: '2026-02-01T00:00:00.000Z',
    }),
  ];

  it('sorts by price ascending (low to high)', () => {
    const sorted = sortPGs(pgs, 'price_asc');
    expect(sorted.map((p) => p.id)).toEqual(['2', '1', '3']);
  });

  it('sorts by price descending (high to low)', () => {
    const sorted = sortPGs(pgs, 'price_desc');
    expect(sorted.map((p) => p.id)).toEqual(['3', '1', '2']);
  });

  it('sorts by rating descending (highest rated first)', () => {
    const sorted = sortPGs(pgs, 'rating_desc');
    expect(sorted.map((p) => p.id)).toEqual(['1', '3', '2']);
  });

  it('sorts by newest first', () => {
    const sorted = sortPGs(pgs, 'newest');
    expect(sorted.map((p) => p.id)).toEqual(['2', '3', '1']);
  });
});
