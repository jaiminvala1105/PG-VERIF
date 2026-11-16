import { describe, it, expect } from 'vitest';
import {
  isValidLeadStatusTransition,
  formatWhatsAppNumber,
  getWhatsAppVisitMessage,
  getWhatsAppUrl,
} from './leadsWorkflow';
import { mapDocToLead } from './leadsService';

describe('Lead Status Workflow Transitions', () => {
  it('allows valid transitions according to workflow rules', () => {
    expect(isValidLeadStatusTransition('pending', 'confirmed')).toBe(true);
    expect(isValidLeadStatusTransition('pending', 'cancelled')).toBe(true);
    expect(isValidLeadStatusTransition('confirmed', 'cancelled')).toBe(true);
  });

  it('rejects invalid or backwards transitions', () => {
    expect(isValidLeadStatusTransition('confirmed', 'pending')).toBe(false);
    expect(isValidLeadStatusTransition('cancelled', 'pending')).toBe(false);
    expect(isValidLeadStatusTransition('cancelled', 'confirmed')).toBe(false);
    expect(isValidLeadStatusTransition('pending', 'pending')).toBe(false);
    expect(isValidLeadStatusTransition('confirmed', 'confirmed')).toBe(false);
    expect(isValidLeadStatusTransition('cancelled', 'cancelled')).toBe(false);
  });
});

describe('WhatsApp Integration Helpers', () => {
  it('formats 10-digit phone numbers with 91 prefix', () => {
    expect(formatWhatsAppNumber('9876543210')).toBe('919876543210');
    expect(formatWhatsAppNumber('98765-43210')).toBe('919876543210');
    expect(formatWhatsAppNumber('+91 98765 43210')).toBe('919876543210');
  });

  it('generates a prefilled visit message with user and PG details', () => {
    const msg = getWhatsAppVisitMessage(
      'Rahul Sharma',
      'Silver Oak Residency',
      '2026-05-15',
      '11:00 AM'
    );
    expect(msg).toContain('Rahul Sharma');
    expect(msg).toContain('Silver Oak Residency');
    expect(msg).toContain('2026-05-15');
    expect(msg).toContain('11:00 AM');
  });

  it('constructs a valid https://wa.me/ link', () => {
    const url = getWhatsAppUrl('9876543210', 'Hello from owner');
    expect(url).toContain('https://wa.me/919876543210?text=Hello%20from%20owner');
  });
});

describe('Lead Document Mapping', () => {
  it('maps doc data to typed Lead with default values', () => {
    const mockData = {
      pgId: 'pg-101',
      pgName: 'Sunrise PG',
      ownerId: 'owner-xyz',
      userId: 'user-abc',
      userName: 'Amit Patel',
      userPhone: '9988776655',
      visitDate: '2026-04-20',
      visitTime: '04:30 PM',
      notes: 'Looking for single occupancy room',
      status: 'pending',
    };

    const lead = mapDocToLead(mockData, 'lead-1');
    expect(lead.id).toBe('lead-1');
    expect(lead.userName).toBe('Amit Patel');
    expect(lead.status).toBe('pending');
    expect(lead.notes).toBe('Looking for single occupancy room');
    expect(lead.createdAt).toBeDefined();
    expect(lead.updatedAt).toBeDefined();
  });
});

describe('Lead Security & Parameter Validation', () => {
  it('rejects lead status updates missing ownerId or leadId', async () => {
    const { updateLeadStatusByOwner } = await import('./leadsService');

    await expect(
      updateLeadStatusByOwner({ leadId: 'lead-1', ownerId: '', nextStatus: 'confirmed' })
    ).rejects.toThrow('Authentication required: ownerId must be provided.');

    await expect(
      updateLeadStatusByOwner({ leadId: '', ownerId: 'owner-1', nextStatus: 'confirmed' })
    ).rejects.toThrow('Lead ID is required.');
  });
});

