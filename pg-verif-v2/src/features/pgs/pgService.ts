import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { PG } from './types';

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
  const pgsRef = collection(db, 'pgs');
  const q = query(pgsRef, where('status', '==', 'verified'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) => mapDocToPG(docSnap, docSnap.id));
};

export const getPGById = async (id: string): Promise<PG | null> => {
  if (!id.trim()) {
    return null;
  }

  const pgRef = doc(db, 'pgs', id);
  const snapshot = await getDoc(pgRef);

  if (!snapshot.exists()) {
    return null;
  }

  return mapDocToPG(snapshot.data(), snapshot.id);
};
