import { BaseEntity, GeoLocation } from '@/types';

export type PGGender = 'male' | 'female' | 'unisex';

export type PGStatus = 'verified' | 'pending' | 'rejected';

export type OccupancyType = 'sharing1' | 'sharing2' | 'sharing3' | 'sharing4';

export interface RoomPricingTier {
  sharing1: number | null;
  sharing2: number | null;
  sharing3: number | null;
  sharing4: number | null;
}

export interface PGPricing {
  ac: RoomPricingTier;
  nonAc: RoomPricingTier;
}

export interface PGRatings {
  average: number;
  totalReviews: number;
  cleanliness: number;
  safety: number;
  foodQuality: number;
  valueForMoney: number;
}

export interface PGFoodInfo {
  available: boolean;
  type?: 'veg' | 'non-veg' | 'both';
  mealPlans?: string[];
}

export interface PG extends BaseEntity {
  name: string;
  city: string;
  address: string;
  location: GeoLocation;
  gender: PGGender;
  pricing: PGPricing;
  minPrice: number;
  deposit: number;
  noticePeriod: string;
  amenities: string[];
  images: string[];
  rules: string[];
  food: PGFoodInfo;
  ratings: PGRatings;
  pendingComplaintsCount: number;
  status: PGStatus;
  ownerId: string;
  contactPhone: string;
  contactEmail: string;
}

export interface PGListingSummary extends BaseEntity {
  name: string;
  city: string;
  address: string;
  minPrice: number;
  gender: PGGender;
  status: PGStatus;
  images: string[];
  ratings: {
    average: number;
    totalReviews: number;
  };
  pendingComplaintsCount: number;
}
