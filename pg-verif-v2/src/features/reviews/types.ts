import { BaseEntity } from '@/types';

export interface ReviewRatings {
  overall: number;
  cleanliness: number;
  safety: number;
  foodQuality: number;
  valueForMoney: number;
}

export interface Review extends BaseEntity {
  pgId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: ReviewRatings;
  comment: string;
  pros: string[];
  cons: string[];
  verifiedTenant: boolean;
}

export interface ReviewCategoryAverages {
  cleanliness: number;
  safety: number;
  foodQuality: number;
  valueForMoney: number;
}
