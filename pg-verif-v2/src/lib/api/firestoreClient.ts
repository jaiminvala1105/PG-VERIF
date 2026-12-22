import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  type DocumentData,
  type QueryConstraint,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { FirebaseError } from 'firebase/app';
import { db } from '@/lib/firebase';
import { AppError, getErrorMessage } from '@/lib/errors';

/**
 * Wraps an async API/service call and normalizes errors into AppError.
 */
export const withApiError = async <T>(
  operation: string,
  fn: () => Promise<T>
): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    const code = error instanceof FirebaseError ? error.code : 'API_ERROR';
    throw new AppError(`${operation}: ${getErrorMessage(error)}`, code, error);
  }
};

/**
 * Fetches and maps all documents matching optional Firestore query constraints.
 */
export const fetchCollection = async <T>(
  collectionName: string,
  mapper: (snapshot: QueryDocumentSnapshot<DocumentData>, id: string) => T,
  ...constraints: QueryConstraint[]
): Promise<T[]> => {
  return withApiError(`Failed to fetch ${collectionName}`, async () => {
    const colRef = collection(db, collectionName);
    const q = constraints.length > 0 ? query(colRef, ...constraints) : colRef;
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => mapper(docSnap, docSnap.id));
  });
};

/**
 * Fetches and maps a single Firestore document by ID, returning null if missing.
 */
export const fetchDocById = async <T>(
  collectionName: string,
  id: string,
  mapper: (data: DocumentData, id: string) => T
): Promise<T | null> => {
  if (!id.trim()) {
    return null;
  }

  return withApiError(`Failed to fetch ${collectionName}/${id}`, async () => {
    const docRef = doc(db, collectionName, id);
    const snapshot = await getDoc(docRef);
    if (!snapshot.exists()) {
      return null;
    }
    return mapper(snapshot.data(), snapshot.id);
  });
};
