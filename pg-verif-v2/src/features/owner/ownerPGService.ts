import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { PG, PGPricing, RoomPricingTier } from '@/features/pgs/types';
import { getEffectiveMinPrice } from '@/features/pgs/pgFilters';
import type { OwnerPGFormData } from './ownerPGSchema';

export const DEFAULT_PG_IMAGE =
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80';

export interface FlexibleRoomTier {
  sharing1?: number | null;
  sharing2?: number | null;
  sharing3?: number | null;
  sharing4?: number | null;
}

export interface FlexiblePricing {
  ac?: FlexibleRoomTier | null;
  nonAc?: FlexibleRoomTier | null;
}

const sanitizePricingTier = (tier?: FlexibleRoomTier | null): RoomPricingTier => ({
  sharing1: typeof tier?.sharing1 === 'number' && tier.sharing1 > 0 ? tier.sharing1 : null,
  sharing2: typeof tier?.sharing2 === 'number' && tier.sharing2 > 0 ? tier.sharing2 : null,
  sharing3: typeof tier?.sharing3 === 'number' && tier.sharing3 > 0 ? tier.sharing3 : null,
  sharing4: typeof tier?.sharing4 === 'number' && tier.sharing4 > 0 ? tier.sharing4 : null,
});

export const sanitizePricing = (pricing?: FlexiblePricing | null): PGPricing => ({
  ac: sanitizePricingTier(pricing?.ac),
  nonAc: sanitizePricingTier(pricing?.nonAc),
});

export const mapDocToOwnerPG = (
  snapshot: QueryDocumentSnapshot<DocumentData> | DocumentData,
  id: string
): PG => {
  const data = typeof snapshot.data === 'function' ? snapshot.data() : snapshot;
  const pricing = sanitizePricing(data.pricing);

  const partialPG: PG = {
    id,
    name: data.name ?? '',
    city: data.city ?? '',
    address: data.address ?? '',
    location: data.location ?? { lat: 23.0225, lng: 72.5714 },
    gender: data.gender ?? 'unisex',
    pricing,
    minPrice: 0,
    deposit: typeof data.deposit === 'number' ? data.deposit : 0,
    noticePeriod: data.noticePeriod ?? '',
    amenities: Array.isArray(data.amenities) ? data.amenities : [],
    images: Array.isArray(data.images) && data.images.length > 0 ? data.images : [DEFAULT_PG_IMAGE],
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
    pendingComplaintsCount: typeof data.pendingComplaintsCount === 'number' ? data.pendingComplaintsCount : 0,
    status: data.status === 'verified' || data.status === 'rejected' ? data.status : 'pending',
    ownerId: data.ownerId ?? '',
    contactPhone: data.contactPhone ?? '',
    contactEmail: data.contactEmail ?? '',
    createdAt: data.createdAt ?? new Date().toISOString(),
    updatedAt: data.updatedAt ?? new Date().toISOString(),
  };

  partialPG.minPrice = getEffectiveMinPrice(partialPG);
  return partialPG;
};

/**
 * Fetches all PGs owned by the specified authenticated owner UID.
 */
export const getPGsByOwnerId = async (ownerId: string): Promise<PG[]> => {
  if (!ownerId || !ownerId.trim()) {
    return [];
  }

  const pgsRef = collection(db, 'pgs');
  const q = query(pgsRef, where('ownerId', '==', ownerId.trim()));
  const snapshot = await getDocs(q);

  const pgs = snapshot.docs.map((d) => mapDocToOwnerPG(d, d.id));
  return pgs.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
};

export type CreateOwnerPGInput = OwnerPGFormData & {
  images?: string[];
};

/**
 * Creates a new PG listing owned by the authenticated owner.
 * Strictly assigns ownerId = authenticated UID and status = 'pending'.
 */
export const createOwnerPG = async (
  ownerId: string,
  input: CreateOwnerPGInput
): Promise<PG> => {
  if (!ownerId || !ownerId.trim()) {
    throw new Error('Authentication required: ownerId must be provided.');
  }

  const sanitizedPricing = sanitizePricing(input.pricing);
  const now = new Date().toISOString();
  const pgsCollection = collection(db, 'pgs');
  const newDocRef = doc(pgsCollection);

  const tempPG: PG = {
    id: newDocRef.id,
    name: input.name.trim(),
    city: input.city.trim(),
    address: input.address.trim(),
    location: input.location ?? { lat: 23.0225, lng: 72.5714 },
    gender: input.gender,
    pricing: sanitizedPricing,
    minPrice: 0,
    deposit: input.deposit,
    noticePeriod: input.noticePeriod.trim(),
    amenities: input.amenities ?? [],
    images: input.images && input.images.length > 0 ? input.images : [DEFAULT_PG_IMAGE],
    rules: input.rules ?? [],
    food: input.food ?? { available: false },
    ratings: {
      average: 0,
      totalReviews: 0,
      cleanliness: 0,
      safety: 0,
      foodQuality: 0,
      valueForMoney: 0,
    },
    pendingComplaintsCount: 0,
    status: 'pending', // Always initialized as pending for verification
    ownerId: ownerId.trim(), // Strictly bound to the authenticated owner UID
    contactPhone: input.contactPhone.trim(),
    contactEmail: input.contactEmail.trim(),
    createdAt: now,
    updatedAt: now,
  };

  tempPG.minPrice = getEffectiveMinPrice(tempPG);

  await setDoc(newDocRef, tempPG);
  return tempPG;
};

export type UpdateOwnerPGInput = Partial<OwnerPGFormData> & {
  images?: string[];
  status?: never; // Owners must never update status directly
  ownerId?: never; // Owners must never reassign ownership
};

/**
 * Updates an existing PG owned by the authenticated owner.
 * Validates ownership and prevents unauthorized status alterations.
 */
export const updateOwnerPG = async (
  ownerId: string,
  pgId: string,
  input: UpdateOwnerPGInput
): Promise<PG> => {
  if (!ownerId || !ownerId.trim()) {
    throw new Error('Authentication required: ownerId must be provided.');
  }

  if (!pgId || !pgId.trim()) {
    throw new Error('Property ID is required.');
  }

  // Explicit security checks against attempting to set status or hijack ownership
  if ((input as Record<string, unknown>).status === 'verified' || (input as Record<string, unknown>).status === 'rejected') {
    throw new Error('Unauthorized: Owners cannot verify or reject property listings.');
  }

  const pgDocRef = doc(db, 'pgs', pgId.trim());
  const snapshot = await getDoc(pgDocRef);

  if (!snapshot.exists()) {
    throw new Error('Property not found.');
  }

  const existingData = snapshot.data();

  // Validate ownership
  if (existingData.ownerId !== ownerId.trim()) {
    throw new Error('Unauthorized: You can only update properties that you own.');
  }

  const sanitizedPricing = input.pricing
    ? sanitizePricing(input.pricing)
    : sanitizePricing(existingData.pricing);

  const updatedFood = input.food ? input.food : existingData.food;
  const updatedLocation = input.location ? input.location : existingData.location;

  const now = new Date().toISOString();

  const mergedPG: PG = {
    id: pgId.trim(),
    name: input.name ? input.name.trim() : existingData.name,
    city: input.city ? input.city.trim() : existingData.city,
    address: input.address ? input.address.trim() : existingData.address,
    location: updatedLocation ?? { lat: 23.0225, lng: 72.5714 },
    gender: input.gender ?? existingData.gender,
    pricing: sanitizedPricing,
    minPrice: 0,
    deposit: typeof input.deposit === 'number' ? input.deposit : existingData.deposit,
    noticePeriod: input.noticePeriod ? input.noticePeriod.trim() : existingData.noticePeriod,
    amenities: input.amenities ?? existingData.amenities ?? [],
    images: input.images && input.images.length > 0 ? input.images : existingData.images ?? [DEFAULT_PG_IMAGE],
    rules: input.rules ?? existingData.rules ?? [],
    food: updatedFood ?? { available: false },
    ratings: existingData.ratings ?? {
      average: 0,
      totalReviews: 0,
      cleanliness: 0,
      safety: 0,
      foodQuality: 0,
      valueForMoney: 0,
    },
    pendingComplaintsCount: existingData.pendingComplaintsCount ?? 0,
    // Status stays pending; if previously verified or rejected, remains or re-triggers pending
    status: existingData.status === 'verified' ? 'verified' : 'pending',
    ownerId: existingData.ownerId, // Preserve original owner
    contactPhone: input.contactPhone ? input.contactPhone.trim() : existingData.contactPhone,
    contactEmail: input.contactEmail ? input.contactEmail.trim() : existingData.contactEmail,
    createdAt: existingData.createdAt ?? now,
    updatedAt: now,
  };

  mergedPG.minPrice = getEffectiveMinPrice(mergedPG);

  const updatePayload: Record<string, unknown> = {
    name: mergedPG.name,
    city: mergedPG.city,
    address: mergedPG.address,
    location: mergedPG.location,
    gender: mergedPG.gender,
    pricing: mergedPG.pricing,
    minPrice: mergedPG.minPrice,
    deposit: mergedPG.deposit,
    noticePeriod: mergedPG.noticePeriod,
    amenities: mergedPG.amenities,
    images: mergedPG.images,
    rules: mergedPG.rules,
    food: mergedPG.food,
    contactPhone: mergedPG.contactPhone,
    contactEmail: mergedPG.contactEmail,
    updatedAt: mergedPG.updatedAt,
  };

  await updateDoc(pgDocRef, updatePayload);
  return mergedPG;
};
