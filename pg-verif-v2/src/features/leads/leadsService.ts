import {
  collection,
  doc,
  getDocs,
  getDoc,
  updateDoc,
  query,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Lead, LeadStatus } from './types';
import { isValidLeadStatusTransition } from './leadsWorkflow';

export const mapDocToLead = (
  snapshot: QueryDocumentSnapshot<DocumentData> | DocumentData,
  id: string
): Lead => {
  const data = typeof snapshot.data === 'function' ? snapshot.data() : snapshot;
  return {
    id,
    pgId: data.pgId ?? '',
    pgName: data.pgName ?? 'Accommodation',
    ownerId: data.ownerId ?? '',
    userId: data.userId ?? '',
    userName: data.userName ?? 'Prospective Resident',
    userEmail: data.userEmail || undefined,
    userPhone: data.userPhone ?? '',
    visitDate: data.visitDate ?? '',
    visitTime: data.visitTime ?? '',
    notes: data.notes || undefined,
    status: (data.status as LeadStatus) || 'pending',
    createdAt: data.createdAt ?? new Date().toISOString(),
    updatedAt: data.updatedAt ?? data.createdAt ?? new Date().toISOString(),
  };
};

/**
 * Retrieves leads strictly scoped to the authenticated owner's UID.
 */
export const getLeadsByOwnerId = async (ownerId: string): Promise<Lead[]> => {
  if (!ownerId || !ownerId.trim()) {
    return [];
  }

  const leadsRef = collection(db, 'leads');
  const q = query(leadsRef, where('ownerId', '==', ownerId.trim()));
  const snapshot = await getDocs(q);

  const leads = snapshot.docs.map((docSnap) => mapDocToLead(docSnap, docSnap.id));
  return leads.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export interface UpdateLeadStatusByOwnerInput {
  leadId: string;
  ownerId: string;
  nextStatus: LeadStatus;
}

/**
 * Updates a lead's status after validating ownership and allowed workflow transitions.
 * Ensures pgId, ownerId, userId, and tenant identity fields remain immutable.
 */
export const updateLeadStatusByOwner = async ({
  leadId,
  ownerId,
  nextStatus,
}: UpdateLeadStatusByOwnerInput): Promise<Lead> => {
  if (!ownerId || !ownerId.trim()) {
    throw new Error('Authentication required: ownerId must be provided.');
  }

  if (!leadId || !leadId.trim()) {
    throw new Error('Lead ID is required.');
  }

  const leadRef = doc(db, 'leads', leadId.trim());
  const snapshot = await getDoc(leadRef);

  if (!snapshot.exists()) {
    throw new Error('Lead not found.');
  }

  const currentData = mapDocToLead(snapshot.data(), snapshot.id);

  // Validate ownership
  if (currentData.ownerId !== ownerId.trim()) {
    throw new Error('Unauthorized: You can only update leads for your own properties.');
  }

  // Validate status transition
  if (!isValidLeadStatusTransition(currentData.status, nextStatus)) {
    throw new Error(
      `Invalid status transition: Cannot change status from "${currentData.status}" to "${nextStatus}".`
    );
  }

  const now = new Date().toISOString();

  // Immutable update: only status and updatedAt change
  await updateDoc(leadRef, {
    status: nextStatus,
    updatedAt: now,
  });

  return {
    ...currentData,
    status: nextStatus,
    updatedAt: now,
  };
};
