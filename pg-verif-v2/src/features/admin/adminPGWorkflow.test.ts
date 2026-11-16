import { describe, it, expect } from 'vitest';
import {
  canAdminTransitionPGStatus,
  filterAdminPGs,
  paginatePGs,
} from './adminPGWorkflow';
import type { PG, PGStatus } from '@/features/pgs/types';

describe('Admin PG Moderation Status Transition Rules', () => {
  it('allows pending -> verified transition', () => {
    const result = canAdminTransitionPGStatus('pending', 'verified');
    expect(result.allowed).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  it('allows pending -> rejected transition', () => {
    const result = canAdminTransitionPGStatus('pending', 'rejected');
    expect(result.allowed).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  it('allows rejected -> verified transition', () => {
    const result = canAdminTransitionPGStatus('rejected', 'verified');
    expect(result.allowed).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  it('allows verified -> rejected transition', () => {
    const result = canAdminTransitionPGStatus('verified', 'rejected');
    expect(result.allowed).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  it('forbids transitioning to the same status', () => {
    const resultPending = canAdminTransitionPGStatus('pending', 'pending');
    expect(resultPending.allowed).toBe(false);
    expect(resultPending.reason).toContain('already in "pending" status');

    const resultVerified = canAdminTransitionPGStatus('verified', 'verified');
    expect(resultVerified.allowed).toBe(false);

    const resultRejected = canAdminTransitionPGStatus('rejected', 'rejected');
    expect(resultRejected.allowed).toBe(false);
  });

  it('forbids reverting back to pending from verified or rejected', () => {
    const resultFromVerified = canAdminTransitionPGStatus('verified', 'pending');
    expect(resultFromVerified.allowed).toBe(false);
    expect(resultFromVerified.reason).toContain('cannot be reverted to "pending"');

    const resultFromRejected = canAdminTransitionPGStatus('rejected', 'pending');
    expect(resultFromRejected.allowed).toBe(false);
    expect(resultFromRejected.reason).toContain('cannot be reverted to "pending"');
  });

  it('forbids unsupported transitions', () => {
    const result = canAdminTransitionPGStatus('pending', 'unknown' as PGStatus);
    expect(result.allowed).toBe(false);
  });
});

describe('Admin PG Filtering, Search, and Pagination', () => {
  const samplePGs: PG[] = [
    {
      id: 'pg-1',
      name: 'Sunrise Living PG',
      city: 'Ahmedabad',
      address: 'Navrangpura near University',
      location: { lat: 23.03, lng: 72.56 },
      gender: 'male',
      pricing: {
        ac: { sharing1: 12000, sharing2: 8000, sharing3: null, sharing4: null },
        nonAc: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
      },
      minPrice: 8000,
      deposit: 5000,
      noticePeriod: '30 Days',
      amenities: ['WiFi', 'CCTV', 'AC'],
      images: ['https://example.com/pg1.jpg'],
      rules: ['No smoking'],
      food: { available: true, type: 'veg' },
      ratings: {
        average: 4.5,
        totalReviews: 12,
        cleanliness: 4.5,
        safety: 4.8,
        foodQuality: 4.2,
        valueForMoney: 4.4,
      },
      pendingComplaintsCount: 0,
      status: 'pending',
      ownerId: 'owner-101',
      contactPhone: '9876543210',
      contactEmail: 'owner1@sunrise.com',
      createdAt: '2026-03-01T10:00:00.000Z',
      updatedAt: '2026-03-01T10:00:00.000Z',
    },
    {
      id: 'pg-2',
      name: 'Greenfield Girls PG',
      city: 'Gandhinagar',
      address: 'Sector 7 near Infocity',
      location: { lat: 23.21, lng: 72.63 },
      gender: 'female',
      pricing: {
        ac: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
        nonAc: { sharing1: 9000, sharing2: 6000, sharing3: null, sharing4: null },
      },
      minPrice: 6000,
      deposit: 6000,
      noticePeriod: '1 Month',
      amenities: ['WiFi', 'Washing Machine'],
      images: ['https://example.com/pg2.jpg'],
      rules: ['Curfew 10 PM'],
      food: { available: false },
      ratings: {
        average: 4.0,
        totalReviews: 8,
        cleanliness: 4.0,
        safety: 4.5,
        foodQuality: 0,
        valueForMoney: 4.0,
      },
      pendingComplaintsCount: 0,
      status: 'verified',
      ownerId: 'owner-202',
      contactPhone: '9123456780',
      contactEmail: 'contact@greenfield.com',
      createdAt: '2026-02-15T10:00:00.000Z',
      updatedAt: '2026-02-20T10:00:00.000Z',
    },
    {
      id: 'pg-3',
      name: 'Royal Heritage Residency',
      city: 'Ahmedabad',
      address: 'Satellite SG Highway',
      location: { lat: 23.01, lng: 72.51 },
      gender: 'unisex',
      pricing: {
        ac: { sharing1: 15000, sharing2: 10000, sharing3: null, sharing4: null },
        nonAc: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
      },
      minPrice: 10000,
      deposit: 10000,
      noticePeriod: '2 Months',
      amenities: ['Gym', 'WiFi', 'Swimming Pool'],
      images: ['https://example.com/pg3.jpg'],
      rules: [],
      food: { available: true, type: 'both' },
      ratings: {
        average: 3.5,
        totalReviews: 4,
        cleanliness: 3.0,
        safety: 4.0,
        foodQuality: 3.5,
        valueForMoney: 3.5,
      },
      pendingComplaintsCount: 1,
      status: 'rejected',
      ownerId: 'owner-303',
      contactPhone: '9988776655',
      contactEmail: 'support@royalheritage.com',
      createdAt: '2026-01-10T10:00:00.000Z',
      updatedAt: '2026-01-12T10:00:00.000Z',
    },
  ];

  it('filters by status correctly', () => {
    expect(filterAdminPGs(samplePGs, '', 'all')).toHaveLength(3);
    expect(filterAdminPGs(samplePGs, '', 'pending')).toHaveLength(1);
    expect(filterAdminPGs(samplePGs, '', 'verified')).toHaveLength(1);
    expect(filterAdminPGs(samplePGs, '', 'rejected')).toHaveLength(1);
  });

  it('searches across name, city, address, phone, and owner email', () => {
    expect(filterAdminPGs(samplePGs, 'Sunrise', 'all')).toHaveLength(1);
    expect(filterAdminPGs(samplePGs, 'Gandhinagar', 'all')).toHaveLength(1);
    expect(filterAdminPGs(samplePGs, 'Infocity', 'all')).toHaveLength(1);
    expect(filterAdminPGs(samplePGs, 'support@royalheritage.com', 'all')).toHaveLength(1);
    expect(filterAdminPGs(samplePGs, '9876543210', 'all')).toHaveLength(1);
    expect(filterAdminPGs(samplePGs, 'Ahmedabad', 'all')).toHaveLength(2);
  });

  it('combines search query with status filter', () => {
    expect(filterAdminPGs(samplePGs, 'Ahmedabad', 'pending')).toHaveLength(1);
    expect(filterAdminPGs(samplePGs, 'Ahmedabad', 'rejected')).toHaveLength(1);
    expect(filterAdminPGs(samplePGs, 'Ahmedabad', 'verified')).toHaveLength(0);
  });

  it('paginates listings accurately', () => {
    const page1 = paginatePGs(samplePGs, 1, 2);
    expect(page1.currentPage).toBe(1);
    expect(page1.totalPages).toBe(2);
    expect(page1.totalItems).toBe(3);
    expect(page1.items).toHaveLength(2);
    expect(page1.items[0]?.id).toBe('pg-1');

    const page2 = paginatePGs(samplePGs, 2, 2);
    expect(page2.currentPage).toBe(2);
    expect(page2.items).toHaveLength(1);
    expect(page2.items[0]?.id).toBe('pg-3');
  });

  it('clamps invalid page requests within bounds', () => {
    const pageUnder = paginatePGs(samplePGs, -5, 2);
    expect(pageUnder.currentPage).toBe(1);

    const pageOver = paginatePGs(samplePGs, 100, 2);
    expect(pageOver.currentPage).toBe(2);
  });
});
