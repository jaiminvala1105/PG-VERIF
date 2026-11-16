import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile,
  type UserCredential,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import type { UserProfile } from './types';

export interface EmailPasswordLoginParams {
  email: string;
  pass: string;
}

export interface SignupParams {
  email: string;
  pass: string;
  fullName: string;
  phoneNumber?: string;
  city?: string;
}

export const loginWithEmailPassword = async ({
  email,
  pass,
}: EmailPasswordLoginParams): Promise<UserCredential> => {
  return await signInWithEmailAndPassword(auth, email.trim(), pass);
};

export const signupWithEmailPassword = async ({
  email,
  pass,
  fullName,
  phoneNumber = '',
  city = '',
}: SignupParams): Promise<UserCredential> => {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), pass);
  const { user } = credential;

  await updateProfile(user, { displayName: fullName.trim() });

  const now = new Date().toISOString();
  const initialProfile: UserProfile = {
    uid: user.uid,
    email: user.email ?? email.trim(),
    fullName: fullName.trim(),
    phoneNumber: phoneNumber.trim(),
    role: 'user', // Forced default role, never selected by client
    city: city.trim(),
    savedItems: [],
    createdAt: now,
    updatedAt: now,
  };

  const userDocRef = doc(db, 'users', user.uid);
  await setDoc(userDocRef, initialProfile);

  return credential;
};

export const resetPassword = async (email: string): Promise<void> => {
  await sendPasswordResetEmail(auth, email.trim());
};

export const loginWithGoogle = async (): Promise<UserCredential> => {
  const provider = new GoogleAuthProvider();
  const credential = await signInWithPopup(auth, provider);
  const { user } = credential;

  const userDocRef = doc(db, 'users', user.uid);
  const snapshot = await getDoc(userDocRef);

  if (!snapshot.exists()) {
    const now = new Date().toISOString();
    const initialProfile: UserProfile = {
      uid: user.uid,
      email: user.email ?? '',
      fullName: user.displayName ?? '',
      phoneNumber: user.phoneNumber ?? '',
      photoURL: user.photoURL,
      role: 'user', // Forced default role
      city: '',
      savedItems: [],
      createdAt: now,
      updatedAt: now,
    };
    await setDoc(userDocRef, initialProfile);
  }

  return credential;
};

export const logoutUser = async (): Promise<void> => {
  await signOut(auth);
};
