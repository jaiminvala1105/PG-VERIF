export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface GeoLocation {
  lat: number;
  lng: number;
}

export * from '@/features/auth/types';
export * from '@/features/pgs/types';
export * from '@/features/complaints/types';
export * from '@/features/leads/types';
export * from '@/features/roommates/types';
export * from '@/features/reviews/types';
