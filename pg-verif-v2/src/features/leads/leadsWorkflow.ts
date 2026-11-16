import type { LeadStatus } from './types';

/**
 * Validates allowed status transitions for leads:
 * - pending -> confirmed
 * - pending -> cancelled
 * - confirmed -> cancelled
 */
export const isValidLeadStatusTransition = (
  currentStatus: LeadStatus,
  nextStatus: LeadStatus
): boolean => {
  if (currentStatus === 'pending') {
    return nextStatus === 'confirmed' || nextStatus === 'cancelled';
  }
  if (currentStatus === 'confirmed') {
    return nextStatus === 'cancelled';
  }
  return false;
};

/**
 * Normalizes phone numbers for WhatsApp wa.me links.
 * Adds 91 country code prefix if standard 10-digit Indian mobile number is given.
 */
export const formatWhatsAppNumber = (phone: string): string => {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
};

/**
 * Generates an inquiry message for the owner to reach out to the prospective tenant.
 */
export const getWhatsAppVisitMessage = (
  userName: string,
  pgName: string,
  visitDate: string,
  visitTime: string
): string => {
  const dateFormatted = visitDate || 'the requested date';
  const timeFormatted = visitTime || 'scheduled time';
  return `Hi ${userName}, this is regarding your visit inquiry for ${pgName} scheduled for ${dateFormatted} at ${timeFormatted}. Let me know if you need any directions or have questions!`;
};

/**
 * Returns a direct WhatsApp URL to message the tenant.
 */
export const getWhatsAppUrl = (phone: string, message: string): string => {
  const formattedNumber = formatWhatsAppNumber(phone);
  return `https://wa.me/${formattedNumber}?text=${encodeURIComponent(message)}`;
};
