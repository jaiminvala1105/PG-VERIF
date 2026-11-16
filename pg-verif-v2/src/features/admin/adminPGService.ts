import {
  collection,
  doc,
  getDocs,
  getDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { PG, PGStatus } from '@/features/pgs/types';
import { mapDocToOwnerPG } from '@/features/owner/ownerPGService';
import { canAdminTransitionPGStatus } from './adminPGWorkflow';

/**
 * Retrieves all PG listings across all owners for admin moderation.
 * Ordered chronologically by creation date (newest first).
 */
export const getAllPGsForAdmin = async (): Promise<PG[]> => {
  const pgsRef = collection(db, 'pgs');
  const snapshot = await getDocs(pgsRef);

  const pgs = snapshot.docs.map((docSnap) => mapDocToOwnerPG(docSnap, docSnap.id));
  return pgs.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export interface UpdatePGStatusByAdminParams {
  adminId: string;
  pgId: string;
  newStatus: PGStatus;
}

/**
 * Updates the moderation status of a PG listing.
 * Strictly guarantees:
 * - Admin credentials present
 * - Validated allowed status transition
 * - ownerId and identity fields are NEVER altered
 * - updatedAt is refreshed to current ISO timestamp
 */
export const updatePGStatusByAdmin = async ({
  adminId,
  pgId,
  newStatus,
}: UpdatePGStatusByAdminParams): Promise<PG> => {
  if (!adminId || !adminId.trim()) {
    throw new Error('Authentication required: adminId is required.');
  }

  if (!pgId || !pgId.trim()) {
    throw new Error('PG ID is required.');
  }

  const pgDocRef = doc(db, 'pgs', pgId.trim());
  const snapshot = await getDoc(pgDocRef);

  if (!snapshot.exists()) {
    throw new Error('PG listing not found.');
  }

  const currentPG = mapDocToOwnerPG(snapshot, snapshot.id);

  // Validate allowed transition
  const validation = canAdminTransitionPGStatus(currentPG.status, newStatus);
  if (!validation.allowed) {
    throw new Error(validation.reason || 'Status transition not permitted.');
  }

  const now = new Date().toISOString();

  // Immutable update: ownerId, name, amenities, pricing, etc. are untouched
  await updateDoc(pgDocRef, {
    status: newStatus,
    updatedAt: now,
  });

  return {
    ...currentPG,
    status: newStatus,
    updatedAt: now,
  };
};
