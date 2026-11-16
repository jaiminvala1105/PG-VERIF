import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export const addFavoritePG = async (userId: string, pgId: string): Promise<void> => {
  if (!userId || !pgId) return;
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    savedItems: arrayUnion(pgId),
    updatedAt: new Date().toISOString(),
  });
};

export const removeFavoritePG = async (userId: string, pgId: string): Promise<void> => {
  if (!userId || !pgId) return;
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    savedItems: arrayRemove(pgId),
    updatedAt: new Date().toISOString(),
  });
};
