import {
  collection,
  doc,
  getDocs,
  query,
  where,
  setDoc,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Review } from './types';

const mapDocToReview = (
  snapshot: QueryDocumentSnapshot<DocumentData> | DocumentData,
  id: string
): Review => {
  const data = typeof snapshot.data === 'function' ? snapshot.data() : snapshot;
  return {
    id,
    pgId: data.pgId ?? '',
    userId: data.userId ?? '',
    userName: data.userName ?? 'Anonymous User',
    userAvatar: data.userAvatar,
    rating: data.rating ?? {
      overall: 5,
      cleanliness: 5,
      safety: 5,
      foodQuality: 5,
      valueForMoney: 5,
    },
    comment: data.comment ?? '',
    pros: Array.isArray(data.pros) ? data.pros : [],
    cons: Array.isArray(data.cons) ? data.cons : [],
    verifiedTenant: Boolean(data.verifiedTenant), // Controlled by server/admin
    createdAt: data.createdAt ?? new Date().toISOString(),
    updatedAt: data.updatedAt ?? new Date().toISOString(),
  };
};

export const getReviewsByPGId = async (pgId: string): Promise<Review[]> => {
  if (!pgId.trim()) return [];

  const reviewsRef = collection(db, 'reviews');
  const q = query(reviewsRef, where('pgId', '==', pgId));
  const snapshot = await getDocs(q);

  const reviews = snapshot.docs.map((d) => mapDocToReview(d, d.id));
  // Sort in-memory by newest first
  return reviews.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export interface CreateReviewParams {
  pgId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  cleanliness: number;
  safety: number;
  foodQuality: number;
  valueForMoney: number;
  comment: string;
  pros: string[];
  cons: string[];
}

export const createOrUpdateReview = async (params: CreateReviewParams): Promise<Review> => {
  // Deterministic doc ID `review_${pgId}_${userId}` guarantees 1 review per user per PG
  const docId = `review_${params.pgId}_${params.userId}`;
  const reviewRef = doc(db, 'reviews', docId);

  // Calculate overall rating as average of the 4 categories
  const overall = Number(
    ((params.cleanliness + params.safety + params.foodQuality + params.valueForMoney) / 4).toFixed(1)
  );

  const now = new Date().toISOString();

  const newReviewData = {
    pgId: params.pgId,
    userId: params.userId,
    userName: params.userName,
    userAvatar: params.userAvatar || undefined,
    rating: {
      overall,
      cleanliness: params.cleanliness,
      safety: params.safety,
      foodQuality: params.foodQuality,
      valueForMoney: params.valueForMoney,
    },
    comment: params.comment.trim(),
    pros: params.pros.map((p) => p.trim()).filter(Boolean),
    cons: params.cons.map((c) => c.trim()).filter(Boolean),
    verifiedTenant: false, // Security: Never client-settable
    updatedAt: now,
  };

  await setDoc(
    reviewRef,
    {
      ...newReviewData,
      createdAt: now,
    },
    { merge: true }
  );

  return {
    id: docId,
    ...newReviewData,
    createdAt: now,
  };
};
