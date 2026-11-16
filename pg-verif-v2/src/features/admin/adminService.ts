import {
  collection,
  doc,
  getDocs,
  getDoc,
  updateDoc,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { User, UserRole } from '@/features/auth/types';
import type { AdminDashboardStats, ManageableUserRole } from './types';
import { canAdminModifyUserRole } from './adminWorkflow';

export const mapDocToUser = (
  snapshot: QueryDocumentSnapshot<DocumentData> | DocumentData,
  id: string
): User => {
  const data = typeof snapshot.data === 'function' ? snapshot.data() : snapshot;
  return {
    uid: data.uid || id,
    email: data.email || '',
    fullName: data.fullName || 'Unnamed User',
    phoneNumber: data.phoneNumber || '',
    photoURL: data.photoURL || null,
    role: (data.role as UserRole) || 'user',
    city: data.city || '',
    savedItems: Array.isArray(data.savedItems) ? data.savedItems : [],
    createdAt: data.createdAt || new Date().toISOString(),
    updatedAt: data.updatedAt || data.createdAt || new Date().toISOString(),
  };
};

/**
 * Retrieves aggregate platform statistics without N+1 queries.
 * Queries 'users', 'pgs', and 'complaints' in parallel.
 */
export const getAdminDashboardStats = async (): Promise<AdminDashboardStats> => {
  const [usersSnap, pgsSnap, complaintsSnap] = await Promise.all([
    getDocs(collection(db, 'users')),
    getDocs(collection(db, 'pgs')),
    getDocs(collection(db, 'complaints')),
  ]);

  let totalUsers = 0;
  let totalOwners = 0;
  let totalAdmins = 0;

  for (const docSnap of usersSnap.docs) {
    const role = docSnap.data().role;
    if (role === 'owner') {
      totalOwners++;
    } else if (role === 'admin') {
      totalAdmins++;
    } else {
      totalUsers++;
    }
  }

  let totalPGs = 0;
  let pendingPGs = 0;
  let verifiedPGs = 0;

  for (const docSnap of pgsSnap.docs) {
    totalPGs++;
    const status = docSnap.data().status;
    if (status === 'pending') {
      pendingPGs++;
    } else if (status === 'verified') {
      verifiedPGs++;
    }
  }

  let totalComplaints = 0;
  let activeComplaints = 0;

  for (const docSnap of complaintsSnap.docs) {
    totalComplaints++;
    const status = docSnap.data().status;
    if (status === 'pending' || status === 'in-review') {
      activeComplaints++;
    }
  }

  return {
    totalUsers,
    totalOwners,
    totalAdmins,
    totalPGs,
    pendingPGs,
    verifiedPGs,
    totalComplaints,
    activeComplaints,
  };
};

/**
 * Retrieves all registered users in the platform.
 */
export const getAllUsers = async (): Promise<User[]> => {
  const usersRef = collection(db, 'users');
  const snapshot = await getDocs(usersRef);

  const users = snapshot.docs.map((docSnap) => mapDocToUser(docSnap, docSnap.id));
  return users.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export interface UpdateUserRoleParams {
  adminId: string;
  targetUserId: string;
  newRole: ManageableUserRole;
}

/**
 * Updates a user's role between 'user' and 'owner'.
 * Strictly forbids modifying admin roles or elevating to admin.
 * Keeps uid, email, and identity fields immutable.
 */
export const updateUserRoleByAdmin = async ({
  adminId,
  targetUserId,
  newRole,
}: UpdateUserRoleParams): Promise<User> => {
  if (!adminId || !adminId.trim()) {
    throw new Error('Authentication required: adminId is required.');
  }

  if (!targetUserId || !targetUserId.trim()) {
    throw new Error('Target user ID is required.');
  }

  const userDocRef = doc(db, 'users', targetUserId.trim());
  const snapshot = await getDoc(userDocRef);

  if (!snapshot.exists()) {
    throw new Error('User not found.');
  }

  const currentUser = mapDocToUser(snapshot.data(), snapshot.id);

  // Validate allowed role transition
  const validation = canAdminModifyUserRole(currentUser.role, newRole);
  if (!validation.allowed) {
    throw new Error(validation.reason || 'Role change is not permitted.');
  }

  const now = new Date().toISOString();

  // Immutable update: strictly update role and updatedAt
  await updateDoc(userDocRef, {
    role: newRole,
    updatedAt: now,
  });

  return {
    ...currentUser,
    role: newRole,
    updatedAt: now,
  };
};
