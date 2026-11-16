import { BaseEntity } from '@/types';

export type RoommateGender = 'male' | 'female' | 'other';

export interface RoommateLifestyle {
  smoker: boolean;
  vegetarian: boolean;
  petOwner: boolean;
  nightOwl: boolean;
}

export interface BudgetRange {
  min: number;
  max: number;
}

export interface RoommateProfile extends BaseEntity {
  userId: string;
  name: string;
  age: number;
  gender: RoommateGender;
  occupation: string;
  bio: string;
  budget: BudgetRange;
  preferredLocations: string[];
  lifestyle: RoommateLifestyle;
  interests: string[];
  profileImage?: string;
}

export interface RoommateMatchResult extends RoommateProfile {
  compatibilityScore: number;
}
