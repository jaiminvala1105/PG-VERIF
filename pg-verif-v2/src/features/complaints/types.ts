import { BaseEntity } from '@/types';

export type ComplaintCategory =
  | 'cleanliness'
  | 'food'
  | 'maintenance'
  | 'security'
  | 'owner'
  | 'other';

export type ComplaintSeverity = 'low' | 'medium' | 'high' | 'critical';

export type ComplaintStatus = 'pending' | 'in-review' | 'resolved' | 'closed';

export interface ResolutionTimelineEntry {
  status: ComplaintStatus;
  note: string;
  timestamp: string;
  authorId: string;
  authorRole: 'admin' | 'owner';
}

export interface Complaint extends BaseEntity {
  ticketId: string;
  pgId: string;
  pgName: string;
  ownerId: string;
  userId: string;
  userName: string;
  userEmail?: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  severity: ComplaintSeverity;
  status: ComplaintStatus;
  adminNotes?: string;
  resolutionTimeline?: ResolutionTimelineEntry[];
  submittedAt: string;
}

export type ComplaintSummary = Pick<
  Complaint,
  'id' | 'ticketId' | 'pgId' | 'userId' | 'title' | 'status' | 'severity' | 'createdAt' | 'updatedAt'
>;
