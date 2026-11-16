import { BaseEntity } from '@/types';

export type LeadStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Lead extends BaseEntity {
  pgId: string;
  pgName: string;
  ownerId: string;
  userId: string;
  userName: string;
  userEmail?: string;
  userPhone: string;
  visitDate: string;
  visitTime: string;
  notes?: string;
  status: LeadStatus;
}

export type LeadSummary = Pick<
  Lead,
  'id' | 'pgId' | 'pgName' | 'userName' | 'userPhone' | 'visitDate' | 'visitTime' | 'status' | 'createdAt'
>;
