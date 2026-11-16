export type UserRole = 'user' | 'owner' | 'admin';

export interface User {
  uid: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  photoURL?: string | null;
  role: UserRole;
  city?: string;
  savedItems: string[];
  createdAt: string;
  updatedAt: string;
}

export type UserProfile = User;
