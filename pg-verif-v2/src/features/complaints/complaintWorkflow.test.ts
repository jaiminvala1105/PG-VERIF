import { describe, it, expect } from 'vitest';
import {
  getComplaintSLAStatus,
  SLA_CONFIG,
  isValidOwnerStatusTransition,
  isValidAdminStatusTransition,
} from './complaintWorkflow';

describe('complaintWorkflow SLA presentation', () => {
  it('correctly maps severity to defined SLA target hours', () => {
    expect(SLA_CONFIG.critical.hours).toBe(12);
    expect(SLA_CONFIG.high.hours).toBe(24);
    expect(SLA_CONFIG.medium.hours).toBe(48);
    expect(SLA_CONFIG.low.hours).toBe(72);
  });

  it('marks an active ticket as overdue if submission time exceeded SLA window', () => {
    const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
    const result = getComplaintSLAStatus(twoDaysAgo, 'critical', 'pending');

    expect(result.isOverdue).toBe(true);
    expect(result.isResolvedOrClosed).toBe(false);
    expect(result.displayText).toContain('Target passed');
  });

  it('does not mark a resolved ticket as overdue even if elapsed time is greater than SLA', () => {
    const threeDaysAgo = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();
    const result = getComplaintSLAStatus(threeDaysAgo, 'high', 'resolved');

    expect(result.isOverdue).toBe(false);
    expect(result.isResolvedOrClosed).toBe(true);
    expect(result.displayText).toContain('Resolved within');
  });

  it('shows remaining hours when deadline is in the future', () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    const result = getComplaintSLAStatus(twoHoursAgo, 'medium', 'in-review');

    expect(result.isOverdue).toBe(false);
    expect(result.remainingHours).toBeGreaterThan(0);
    expect(result.displayText).toContain('remaining');
  });

  it('validates allowed owner transitions correctly', () => {
    expect(isValidOwnerStatusTransition('pending', 'in-review')).toBe(true);
    expect(isValidOwnerStatusTransition('in-review', 'resolved')).toBe(true);
    // Disallowed transitions
    expect(isValidOwnerStatusTransition('pending', 'resolved')).toBe(false);
    expect(isValidOwnerStatusTransition('pending', 'closed')).toBe(false);
    expect(isValidOwnerStatusTransition('in-review', 'closed')).toBe(false);
    expect(isValidOwnerStatusTransition('resolved', 'closed')).toBe(false);
  });

  it('validates allowed admin transitions correctly', () => {
    expect(isValidAdminStatusTransition('pending', 'in-review')).toBe(true);
    expect(isValidAdminStatusTransition('in-review', 'resolved')).toBe(true);
    expect(isValidAdminStatusTransition('resolved', 'closed')).toBe(true);

    // Disallowed skip or backward transitions
    expect(isValidAdminStatusTransition('pending', 'resolved')).toBe(false);
    expect(isValidAdminStatusTransition('pending', 'closed')).toBe(false);
    expect(isValidAdminStatusTransition('in-review', 'closed')).toBe(false);
    expect(isValidAdminStatusTransition('closed', 'pending')).toBe(false);
    expect(isValidAdminStatusTransition('closed', 'in-review')).toBe(false);
  });
});

describe('Complaint Security & Parameter Validation', () => {
  it('enforces required userId, pgId, and ownerId when creating a complaint', async () => {
    const { createComplaint } = await import('./complaintsService');

    const baseInput = {
      pgId: 'pg-1',
      pgName: 'PG Name',
      ownerId: 'owner-1',
      userId: 'user-1',
      userName: 'Tenant',
      title: 'Issue',
      description: 'Description of problem',
      category: 'maintenance' as const,
      severity: 'medium' as const,
    };

    await expect(createComplaint({ ...baseInput, userId: '' })).rejects.toThrow(
      'Authenticated user ID is required to file a complaint.'
    );

    await expect(createComplaint({ ...baseInput, pgId: '' })).rejects.toThrow(
      'PG accommodation ID is required.'
    );

    await expect(createComplaint({ ...baseInput, ownerId: '' })).rejects.toThrow(
      'Valid owner ID from PG data is required.'
    );
  });
});


