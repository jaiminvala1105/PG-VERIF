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
import type { Complaint, ComplaintCategory, ComplaintSeverity, ComplaintStatus } from './types';
import { isValidOwnerStatusTransition, isValidAdminStatusTransition } from './complaintWorkflow';

export const generateTicketId = (): string => {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let randomStr = '';
  for (let i = 0; i < 5; i++) {
    randomStr += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `CPL-${randomStr}`;
};

const mapDocToComplaint = (
  snapshot: QueryDocumentSnapshot<DocumentData> | DocumentData,
  id: string
): Complaint => {
  const data = typeof snapshot.data === 'function' ? snapshot.data() : snapshot;
  return {
    id,
    ticketId: data.ticketId ?? id,
    pgId: data.pgId ?? '',
    pgName: data.pgName ?? 'Accommodation',
    ownerId: data.ownerId ?? '',
    userId: data.userId ?? '',
    userName: data.userName ?? 'Anonymous',
    userEmail: data.userEmail || undefined,
    title: data.title ?? '',
    description: data.description ?? '',
    category: data.category ?? 'other',
    severity: data.severity ?? 'medium',
    status: data.status ?? 'pending',
    adminNotes: data.adminNotes || undefined,
    resolutionTimeline: Array.isArray(data.resolutionTimeline)
      ? data.resolutionTimeline
      : [],
    submittedAt: data.submittedAt ?? data.createdAt ?? new Date().toISOString(),
    createdAt: data.createdAt ?? new Date().toISOString(),
    updatedAt: data.updatedAt ?? new Date().toISOString(),
  };
};

export const getComplaintsByUserId = async (userId: string): Promise<Complaint[]> => {
  if (!userId || !userId.trim()) return [];

  const complaintsRef = collection(db, 'complaints');
  const q = query(complaintsRef, where('userId', '==', userId));
  const snapshot = await getDocs(q);

  const complaints = snapshot.docs.map((d) => mapDocToComplaint(d, d.id));
  return complaints.sort(
    (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
  );
};

export interface CreateComplaintInput {
  pgId: string;
  pgName: string;
  ownerId: string;
  userId: string;
  userName: string;
  userEmail?: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  severity: ComplaintSeverity;
}

export const createComplaint = async (
  input: CreateComplaintInput
): Promise<Complaint> => {
  if (!input.userId || !input.userId.trim()) {
    throw new Error('Authenticated user ID is required to file a complaint.');
  }

  if (!input.pgId || !input.pgId.trim()) {
    throw new Error('PG accommodation ID is required.');
  }

  if (!input.ownerId || !input.ownerId.trim()) {
    throw new Error('Valid owner ID from PG data is required.');
  }

  const complaintsRef = collection(db, 'complaints');
  const newDocRef = doc(complaintsRef);
  const now = new Date().toISOString();
  const ticketId = generateTicketId();

  const complaintData = {
    ticketId,
    pgId: input.pgId,
    pgName: input.pgName,
    ownerId: input.ownerId,
    userId: input.userId,
    userName: input.userName,
    userEmail: input.userEmail || null,
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category,
    severity: input.severity,
    status: 'pending' as const,
    adminNotes: '',
    resolutionTimeline: [
      {
        status: 'pending' as const,
        note: 'Complaint registered by tenant. Awaiting review.',
        timestamp: now,
        authorId: input.userId,
        authorRole: 'owner' as const, // initial acknowledgement entry
      },
    ],
    submittedAt: now,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(newDocRef, complaintData);

  return mapDocToComplaint(complaintData, newDocRef.id);
};

export const getComplaintById = async (id: string): Promise<Complaint | null> => {
  if (!id.trim()) return null;
  const docRef = doc(db, 'complaints', id);
  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) return null;
  return mapDocToComplaint(snapshot, snapshot.id);
};

export const getComplaintsByOwnerId = async (ownerId: string): Promise<Complaint[]> => {
  if (!ownerId || !ownerId.trim()) return [];

  const complaintsRef = collection(db, 'complaints');
  const q = query(complaintsRef, where('ownerId', '==', ownerId));
  const snapshot = await getDocs(q);

  const complaints = snapshot.docs.map((d) => mapDocToComplaint(d, d.id));
  return complaints.sort(
    (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
  );
};

export interface UpdateComplaintStatusByOwnerInput {
  complaintId: string;
  ownerId: string;
  nextStatus: ComplaintStatus;
  note: string;
}

export const updateComplaintStatusByOwner = async (
  input: UpdateComplaintStatusByOwnerInput
): Promise<Complaint> => {
  if (!input.complaintId || !input.complaintId.trim()) {
    throw new Error('Complaint ID is required.');
  }

  if (!input.ownerId || !input.ownerId.trim()) {
    throw new Error('Authenticated owner ID is required.');
  }

  if (!input.note || !input.note.trim()) {
    throw new Error('A timeline update note is required.');
  }

  const docRef = doc(db, 'complaints', input.complaintId);
  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) {
    throw new Error('Complaint not found.');
  }

  const complaintData = snapshot.data();

  // Validate owner ownership
  if (complaintData.ownerId !== input.ownerId) {
    throw new Error('Unauthorized: You are not the owner of the property for this complaint.');
  }

  // Validate allowed owner status transition
  const currentStatus: ComplaintStatus = complaintData.status || 'pending';
  if (!isValidOwnerStatusTransition(currentStatus, input.nextStatus)) {
    throw new Error(
      `Invalid status transition: Cannot change status from "${currentStatus}" to "${input.nextStatus}".`
    );
  }

  const now = new Date().toISOString();
  const existingTimeline = Array.isArray(complaintData.resolutionTimeline)
    ? complaintData.resolutionTimeline
    : [];

  const newTimelineEntry = {
    status: input.nextStatus,
    note: input.note.trim(),
    timestamp: now,
    authorId: input.ownerId,
    authorRole: 'owner' as const,
  };

  const updatedTimeline = [...existingTimeline, newTimelineEntry];

  // Update only status, timeline, and updatedAt. Keep userId, ownerId, ticketId immutable.
  await updateDoc(docRef, {
    status: input.nextStatus,
    resolutionTimeline: updatedTimeline,
    updatedAt: now,
  });

  return mapDocToComplaint(
    {
      ...complaintData,
      status: input.nextStatus,
      resolutionTimeline: updatedTimeline,
      updatedAt: now,
    },
    input.complaintId
  );
};

export const getAllComplaints = async (): Promise<Complaint[]> => {
  const complaintsRef = collection(db, 'complaints');
  const snapshot = await getDocs(complaintsRef);

  const complaints = snapshot.docs.map((d) => mapDocToComplaint(d, d.id));
  return complaints.sort(
    (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
  );
};

export interface UpdateComplaintStatusByAdminInput {
  complaintId: string;
  adminId: string;
  nextStatus: ComplaintStatus;
  note: string;
  adminNotes?: string;
}

export const updateComplaintStatusByAdmin = async (
  input: UpdateComplaintStatusByAdminInput
): Promise<Complaint> => {
  if (!input.complaintId || !input.complaintId.trim()) {
    throw new Error('Complaint ID is required.');
  }

  if (!input.adminId || !input.adminId.trim()) {
    throw new Error('Authenticated admin ID is required.');
  }

  if (!input.note || !input.note.trim()) {
    throw new Error('A timeline update note is required.');
  }

  const docRef = doc(db, 'complaints', input.complaintId);
  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) {
    throw new Error('Complaint not found.');
  }

  const complaintData = snapshot.data();
  const currentStatus: ComplaintStatus = complaintData.status || 'pending';

  if (!isValidAdminStatusTransition(currentStatus, input.nextStatus)) {
    throw new Error(
      `Invalid status transition: Cannot change status from "${currentStatus}" to "${input.nextStatus}".`
    );
  }


  const now = new Date().toISOString();
  const existingTimeline = Array.isArray(complaintData.resolutionTimeline)
    ? complaintData.resolutionTimeline
    : [];

  const newTimelineEntry = {
    status: input.nextStatus,
    note: input.note.trim(),
    timestamp: now,
    authorId: input.adminId,
    authorRole: 'admin' as const,
  };

  const updatedTimeline = [...existingTimeline, newTimelineEntry];

  const updatePayload: Record<string, unknown> = {
    status: input.nextStatus,
    resolutionTimeline: updatedTimeline,
    updatedAt: now,
  };

  if (typeof input.adminNotes === 'string') {
    updatePayload.adminNotes = input.adminNotes.trim();
  }

  // Keep userId, ownerId, ticketId immutable
  await updateDoc(docRef, updatePayload);

  return mapDocToComplaint(
    {
      ...complaintData,
      ...updatePayload,
    },
    input.complaintId
  );
};

