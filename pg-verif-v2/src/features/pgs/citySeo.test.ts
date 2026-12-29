import { describe, it, expect } from 'vitest';
import type { PG } from './types';
import {
  slugifyCity,
  resolveCityBySlug,
  resolveCategoryBySlug,
  filterPGsForCityCategory,
  computeCityMarketStats,
  buildCitySEOMetadata,
} from './citySeo';

const tier = (overrides: Partial<PG['pricing']['ac']> = {}) => ({
  sharing1: 0,
  sharing2: 0,
  sharing3: 0,
  sharing4: 0,
  ...overrides,
});

const makePG = (overrides: Partial<PG> = {}): PG => ({
  id: 'pg-1',
  ownerId: 'owner-1',
  name: 'Sunrise Residency',
  city: 'Bangalore',
  address: 'Koramangala 4th Block',
  location: { lat: 12.9716, lng: 77.5946 },
  gender: 'male',
  pricing: {
    ac: tier({ sharing1: 18000, sharing2: 12000 }),
    nonAc: tier({ sharing2: 9500 }),
  },
  minPrice: 9500,
  deposit: 10000,
  noticePeriod: '1 month',
  amenities: ['WiFi', 'Power Backup', 'Laundry'],
  images: [],
  rules: [],
  food: { available: true, type: 'both' },
  ratings: { average: 4.5, totalReviews: 10, cleanliness: 4.5, safety: 4.5, foodQuality: 4.0, valueForMoney: 4.5 },
  status: 'verified',
  pendingComplaintsCount: 0,
  contactPhone: '9876543210',
  contactEmail: 'owner@example.com',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('citySeo helpers', () => {
  it('slugifies and resolves known and fallback cities', () => {
    expect(slugifyCity('  New Delhi  ')).toBe('new-delhi');
    expect(resolveCityBySlug('bangalore')?.name).toBe('Bangalore');
    expect(resolveCityBySlug('jaipur')).toMatchObject({
      slug: 'jaipur',
      name: 'Jaipur',
      state: 'India',
    });
    expect(resolveCityBySlug('')).toBeNull();
  });

  it('resolves valid category slugs and rejects unknown ones', () => {
    expect(resolveCategoryBySlug('boys')?.gender).toBe('male');
    expect(resolveCategoryBySlug('ac')?.requireAc).toBe(true);
    expect(resolveCategoryBySlug('unknown')).toBeNull();
  });

  it('filters PGs by city and optional gender/AC category', () => {
    const pgs = [
      makePG({ id: '1', city: 'Bangalore', gender: 'male' }),
      makePG({ id: '2', city: 'Bangalore', gender: 'female', pricing: { ac: tier(), nonAc: tier({ sharing2: 8000 }) } }),
      makePG({ id: '3', city: 'Pune', gender: 'male' }),
    ];

    expect(filterPGsForCityCategory(pgs, 'bangalore').map((p) => p.id)).toEqual(['1', '2']);
    expect(
      filterPGsForCityCategory(pgs, 'bangalore', resolveCategoryBySlug('girls')).map((p) => p.id)
    ).toEqual(['2']);
    expect(
      filterPGsForCityCategory(pgs, 'bangalore', resolveCategoryBySlug('ac')).map((p) => p.id)
    ).toEqual(['1']);
  });

  it('computes proprietary city market stats accurately', () => {
    const pgs = [
      makePG({ id: '1', minPrice: 9000, pricing: { ac: tier(), nonAc: tier({ sharing2: 9000 }) }, pendingComplaintsCount: 0, amenities: ['WiFi', 'Gym'] }),
      makePG({ id: '2', minPrice: 12000, pricing: { ac: tier({ sharing2: 12000 }), nonAc: tier() }, pendingComplaintsCount: 2, amenities: ['WiFi', 'Laundry'] }),
      makePG({ id: '3', minPrice: 15000, pricing: { ac: tier({ sharing1: 15000 }), nonAc: tier() }, pendingComplaintsCount: 0, amenities: ['WiFi'] }),
    ];

    const stats = computeCityMarketStats(pgs);
    expect(stats.listingCount).toBe(3);
    expect(stats.minRent).toBe(9000);
    expect(stats.medianRent).toBe(12000);
    expect(stats.maxRent).toBe(15000);
    expect(stats.acCount).toBe(2);
    expect(stats.zeroComplaintCount).toBe(2);
    expect(stats.totalOpenComplaints).toBe(2);
    expect(stats.topAmenities[0]).toEqual({ name: 'WiFi', count: 3 });
  });

  it('gates thin pages with shouldIndex=false when listingCount is 0', () => {
    const city = resolveCityBySlug('pune')!;
    const emptyStats = computeCityMarketStats([]);
    const thinMeta = buildCitySEOMetadata(city, emptyStats);
    expect(thinMeta.shouldIndex).toBe(false);
    expect(thinMeta.canonicalPath).toBe('/pgs/pune');

    const populatedMeta = buildCitySEOMetadata(city, computeCityMarketStats([makePG({ city: 'Pune' })]));
    expect(populatedMeta.shouldIndex).toBe(true);
    expect(populatedMeta.title).toBe('Verified PGs in Pune | PG-VERIF');
  });
});
