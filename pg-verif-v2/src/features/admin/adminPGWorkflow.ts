import type { PG, PGStatus } from '@/features/pgs/types';

export interface PGStatusTransitionValidationResult {
  allowed: boolean;
  reason?: string;
}

/**
 * Validates allowed status transitions for admin PG moderation:
 * - pending -> verified
 * - pending -> rejected
 * - rejected -> verified
 * - verified -> rejected
 */
export const canAdminTransitionPGStatus = (
  currentStatus: PGStatus,
  targetStatus: PGStatus
): PGStatusTransitionValidationResult => {
  if (currentStatus === targetStatus) {
    return {
      allowed: false,
      reason: `PG listing is already in "${currentStatus}" status.`,
    };
  }

  // Transitions back to pending are not permitted in admin moderation
  if (targetStatus === 'pending') {
    return {
      allowed: false,
      reason: 'Status cannot be reverted to "pending" once moderated.',
    };
  }

  if (currentStatus === 'pending' && (targetStatus === 'verified' || targetStatus === 'rejected')) {
    return { allowed: true };
  }

  if (currentStatus === 'rejected' && targetStatus === 'verified') {
    return { allowed: true };
  }

  if (currentStatus === 'verified' && targetStatus === 'rejected') {
    return { allowed: true };
  }

  return {
    allowed: false,
    reason: `Invalid transition from "${currentStatus}" to "${targetStatus}".`,
  };
};

export const filterAdminPGs = (
  pgs: PG[],
  searchQuery: string,
  statusFilter: 'all' | PGStatus
): PG[] => {
  const query = searchQuery.trim().toLowerCase();

  return pgs.filter((pg) => {
    const matchesSearch =
      query === '' ||
      pg.name.toLowerCase().includes(query) ||
      pg.city.toLowerCase().includes(query) ||
      (pg.address && pg.address.toLowerCase().includes(query)) ||
      (pg.contactEmail && pg.contactEmail.toLowerCase().includes(query)) ||
      (pg.contactPhone && pg.contactPhone.toLowerCase().includes(query));

    const matchesStatus = statusFilter === 'all' || pg.status === statusFilter;

    return matchesSearch && matchesStatus;
  });
};

export const paginatePGs = (
  pgs: PG[],
  page: number,
  pageSize: number
): {
  items: PG[];
  totalPages: number;
  currentPage: number;
  totalItems: number;
} => {
  const totalItems = pgs.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const items = pgs.slice(startIndex, startIndex + pageSize);

  return {
    items,
    totalPages,
    currentPage,
    totalItems,
  };
};
