import { describe, it, expect } from 'vitest';
import { ownerPGFormSchema } from './ownerPGSchema';
import { sanitizePricing, mapDocToOwnerPG } from './ownerPGService';
import type { PGPricing } from '@/features/pgs/types';

describe('Owner PG Schema Validation', () => {
  const validBaseInput = {
    name: 'Green Residency PG',
    city: 'Ahmedabad',
    address: 'Near Commerce Six Roads, Navrangpura',
    gender: 'unisex' as const,
    contactPhone: '9876543210',
    contactEmail: 'owner@greenresidency.com',
    deposit: 5000,
    noticePeriod: '30 Days',
    pricing: {
      ac: {
        sharing1: 12000,
        sharing2: 8000,
        sharing3: null,
        sharing4: null,
      },
      nonAc: {
        sharing1: null,
        sharing2: null,
        sharing3: null,
        sharing4: null,
      },
    },
    amenities: ['WiFi', 'CCTV', 'Power Backup'],
    rules: ['No smoking'],
    food: {
      available: true,
      type: 'veg' as const,
    },
    location: { lat: 23.03, lng: 72.56 },
  };

  it('validates a complete and correct PG form input', () => {
    const result = ownerPGFormSchema.safeParse(validBaseInput);
    expect(result.success).toBe(true);
  });

  it('rejects input when property name is too short', () => {
    const input = { ...validBaseInput, name: 'AB' };
    const result = ownerPGFormSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain('at least 3 characters');
    }
  });

  it('rejects invalid contact email', () => {
    const input = { ...validBaseInput, contactEmail: 'not-an-email' };
    const result = ownerPGFormSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain('valid email address');
    }
  });

  it('rejects negative deposit amount', () => {
    const input = { ...validBaseInput, deposit: -500 };
    const result = ownerPGFormSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain('cannot be negative');
    }
  });

  it('rejects pricing when all room tiers are empty or null', () => {
    const input = {
      ...validBaseInput,
      pricing: {
        ac: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
        nonAc: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
      },
    };
    const result = ownerPGFormSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain(
        'at least one room sharing price greater than ₹0'
      );
    }
  });

  it('accepts pricing when only non-AC sharing is specified', () => {
    const input = {
      ...validBaseInput,
      pricing: {
        ac: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
        nonAc: { sharing1: null, sharing2: 5500, sharing3: null, sharing4: null },
      },
    };
    const result = ownerPGFormSchema.safeParse(input);
    expect(result.success).toBe(true);
  });
});

describe('Owner PG Service Data Mapping & Sanitization', () => {
  it('sanitizes pricing tiers by normalizing non-positive values to null', () => {
    const dirtyPricing: Partial<PGPricing> = {
      ac: { sharing1: 10000, sharing2: 0, sharing3: -500, sharing4: null },
      nonAc: { sharing1: 8000, sharing2: null, sharing3: null, sharing4: null },
    };

    const sanitized = sanitizePricing(dirtyPricing);
    expect(sanitized.ac.sharing1).toBe(10000);
    expect(sanitized.ac.sharing2).toBeNull();
    expect(sanitized.ac.sharing3).toBeNull();
    expect(sanitized.ac.sharing4).toBeNull();
    expect(sanitized.nonAc.sharing1).toBe(8000);
  });

  it('maps doc data to typed PG and calculates minPrice correctly', () => {
    const mockDocData = {
      name: 'Skyline PG',
      city: 'Ahmedabad',
      address: 'Vastrapur',
      ownerId: 'owner-123',
      status: 'pending',
      pricing: {
        ac: { sharing1: 15000, sharing2: 9500, sharing3: null, sharing4: null },
        nonAc: { sharing1: null, sharing2: 7000, sharing3: null, sharing4: null },
      },
      deposit: 10000,
      noticePeriod: '1 Month',
      contactPhone: '9876543210',
      contactEmail: 'skyline@owner.com',
    };

    const pg = mapDocToOwnerPG(mockDocData, 'pg-skyline-1');
    expect(pg.id).toBe('pg-skyline-1');
    expect(pg.ownerId).toBe('owner-123');
    expect(pg.status).toBe('pending');
    expect(pg.minPrice).toBe(7000); // Lowest valid price across all tiers
  });
});

describe('Owner PG Security & Data Integrity Protections', () => {
  it('prevents owner listings from accepting empty or invalid ownerIds on creation', async () => {
    const { createOwnerPG } = await import('./ownerPGService');
    const dummyInput = {
      name: 'Test PG',
      city: 'City',
      address: 'Address 123',
      gender: 'unisex' as const,
      contactPhone: '9876543210',
      contactEmail: 'test@example.com',
      deposit: 5000,
      noticePeriod: '30 Days',
      pricing: {
        ac: { sharing1: 10000, sharing2: null, sharing3: null, sharing4: null },
        nonAc: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
      },
      amenities: [],
      rules: [],
      food: { available: false },
      location: { lat: 23.0225, lng: 72.5714 },
    };

    await expect(createOwnerPG('', dummyInput)).rejects.toThrow('Authentication required: ownerId must be provided.');
    await expect(createOwnerPG('   ', dummyInput)).rejects.toThrow('Authentication required: ownerId must be provided.');

  });

  it('rejects attempts by owners to self-verify or reject properties via update', async () => {
    const { updateOwnerPG } = await import('./ownerPGService');
    const maliciousInput = {
      status: 'verified',
    } as unknown as Parameters<typeof updateOwnerPG>[2];

    await expect(updateOwnerPG('owner-1', 'pg-1', maliciousInput)).rejects.toThrow(
      'Unauthorized: Owners cannot verify or reject property listings.'
    );
  });
});

