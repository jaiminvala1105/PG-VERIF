import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  type DocumentData,
  type DocumentSnapshot,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { RoommateProfile } from './types';

const mapDocToProfile = (
  snapshot: DocumentSnapshot<DocumentData> | DocumentData,
  id: string
): RoommateProfile => {
  const data = typeof snapshot.data === 'function' ? snapshot.data() : snapshot;
  return {
    id,
    userId: data.userId ?? id,
    name: data.name ?? '',
    age: typeof data.age === 'number' ? data.age : 21,
    gender: data.gender ?? 'other',
    occupation: data.occupation ?? '',
    bio: data.bio ?? '',
    budget: {
      min: data.budget?.min ?? 5000,
      max: data.budget?.max ?? 15000,
    },
    preferredLocations: Array.isArray(data.preferredLocations)
      ? data.preferredLocations
      : [],
    lifestyle: {
      smoker: Boolean(data.lifestyle?.smoker),
      vegetarian: Boolean(data.lifestyle?.vegetarian),
      petOwner: Boolean(data.lifestyle?.petOwner),
      nightOwl: Boolean(data.lifestyle?.nightOwl),
    },
    interests: Array.isArray(data.interests) ? data.interests : [],
    profileImage: data.profileImage || undefined,
    createdAt: data.createdAt ?? new Date().toISOString(),
    updatedAt: data.updatedAt ?? new Date().toISOString(),
  };
};

export const getRoommateProfile = async (
  userId: string
): Promise<RoommateProfile | null> => {
  if (!userId.trim()) return null;

  const docRef = doc(db, 'roommateProfiles', userId);
  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) {
    return null;
  }

  return mapDocToProfile(snapshot, snapshot.id);
};

export const getAllRoommateProfiles = async (): Promise<RoommateProfile[]> => {
  const colRef = collection(db, 'roommateProfiles');
  const snapshot = await getDocs(colRef);

  return snapshot.docs.map((docSnap: QueryDocumentSnapshot<DocumentData>) =>
    mapDocToProfile(docSnap, docSnap.id)
  );
};

export interface UpsertRoommateProfileInput {
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  occupation: string;
  bio: string;
  budget: {
    min: number;
    max: number;
  };
  preferredLocations: string[];
  lifestyle: {
    smoker: boolean;
    vegetarian: boolean;
    petOwner: boolean;
    nightOwl: boolean;
  };
  interests: string[];
  profileImage?: string;
}

export const createOrUpdateRoommateProfile = async (
  userId: string,
  input: UpsertRoommateProfileInput
): Promise<RoommateProfile> => {
  if (!userId.trim()) {
    throw new Error('Authenticated user ID is required.');
  }

  const docRef = doc(db, 'roommateProfiles', userId);
  const existingSnap = await getDoc(docRef);
  const now = new Date().toISOString();

  const dataToSave = {
    userId,
    name: input.name.trim(),
    age: input.age,
    gender: input.gender,
    occupation: input.occupation.trim(),
    bio: input.bio.trim(),
    budget: {
      min: Number(input.budget.min),
      max: Number(input.budget.max),
    },
    preferredLocations: input.preferredLocations.map((loc) => loc.trim()).filter(Boolean),
    lifestyle: {
      smoker: Boolean(input.lifestyle.smoker),
      vegetarian: Boolean(input.lifestyle.vegetarian),
      petOwner: Boolean(input.lifestyle.petOwner),
      nightOwl: Boolean(input.lifestyle.nightOwl),
    },
    interests: input.interests.map((item) => item.trim()).filter(Boolean),
    profileImage: input.profileImage?.trim() || null,
    createdAt: existingSnap.exists()
      ? existingSnap.data()?.createdAt ?? now
      : now,
    updatedAt: now,
  };

  await setDoc(docRef, dataToSave, { merge: true });

  return mapDocToProfile(dataToSave, userId);
};
