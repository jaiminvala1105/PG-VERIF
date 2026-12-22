import {
  documentId,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { fetchCollection, fetchDocById } from '@/lib/api';
import type { PG } from './types';

const COLLECTION = 'pgs';
const FIRESTORE_IN_LIMIT = 30;

const mapDocToPG = (snapshot: QueryDocumentSnapshot<DocumentData> | DocumentData, id: string): PG => {
  const data = typeof snapshot.data === 'function' ? snapshot.data() : snapshot;
  return {
    id,
    name: data.name ?? '',
    city: data.city ?? '',
    address: data.address ?? '',
    location: data.location ?? { lat: 0, lng: 0 },
    gender: data.gender ?? 'unisex',
    pricing: data.pricing ?? {
      ac: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
      nonAc: { sharing1: null, sharing2: null, sharing3: null, sharing4: null },
    },
    minPrice: data.minPrice ?? 0,
    deposit: data.deposit ?? 0,
    noticePeriod: data.noticePeriod ?? '',
    amenities: Array.isArray(data.amenities) ? data.amenities : [],
    images: Array.isArray(data.images) ? data.images : [],
    rules: Array.isArray(data.rules) ? data.rules : [],
    food: data.food ?? { available: false },
    ratings: data.ratings ?? {
      average: 0,
      totalReviews: 0,
      cleanliness: 0,
      safety: 0,
      foodQuality: 0,
      valueForMoney: 0,
    },
    pendingComplaintsCount: data.pendingComplaintsCount ?? 0,
    status: data.status ?? 'pending',
    ownerId: data.ownerId ?? '',
    contactPhone: data.contactPhone ?? '',
    contactEmail: data.contactEmail ?? '',
    createdAt: data.createdAt ?? new Date().toISOString(),
    updatedAt: data.updatedAt ?? new Date().toISOString(),
  };
};

export const getVerifiedPGs = async (): Promise<PG[]> => {
  return fetchCollection(COLLECTION, mapDocToPG, where('status', '==', 'verified'));
};

export const getPGById = async (id: string): Promise<PG | null> => {
  return fetchDocById(COLLECTION, id, mapDocToPG);
};

/**
 * Fetches multiple PGs by ID in batched `documentId() in [...]` queries (chunks of 30)
 * to avoid N+1 individual reads or full-collection downloads.
 */
export const getPGsByIds = async (ids: string[]): Promise<PG[]> => {
  const uniqueIds = Array.from(new Set(ids.map((id) => id.trim()).filter(Boolean)));
  if (uniqueIds.length === 0) {
    return [];
  }

  const chunks: string[][] = [];
  for (let i = 0; i < uniqueIds.length; i += FIRESTORE_IN_LIMIT) {
    chunks.push(uniqueIds.slice(i, i + FIRESTORE_IN_LIMIT));
  }

  const results = await Promise.all(
    chunks.map((chunk) =>
      fetchCollection(
        COLLECTION,
        mapDocToPG,
        where('status', '==', 'verified'),
        where(documentId(), 'in', chunk)
      )
    )
  );

  const byId = new Map(results.flat().map((pg) => [pg.id, pg]));
  return uniqueIds.map((id) => byId.get(id)).filter((pg): pg is PG => Boolean(pg));
};
