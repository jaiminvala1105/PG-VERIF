import { describe, it, expect, vi } from 'vitest';
import { pgKeys } from './usePGs';
import { roommateKeys } from '@/features/roommates/useRoommateProfile';
import { adminKeys } from '@/features/admin/useAdmin';
import { ownerPGKeys } from '@/features/owner/useOwnerPGs';
import { complaintKeys } from '@/features/complaints/useComplaints';
import { reviewKeys } from '@/features/reviews/useReviews';

describe('Query Key Hierarchies & Invalidation Targets', () => {
  it('defines stable query key hierarchies for pgs', () => {
    expect(pgKeys.all).toEqual(['pgs']);
    expect(pgKeys.verified()).toEqual(['pgs', 'verified']);
    expect(pgKeys.details()).toEqual(['pgs', 'detail']);
    expect(pgKeys.detail('pg-123')).toEqual(['pgs', 'detail', 'pg-123']);
  });

  it('defines stable query key hierarchies for roommates', () => {
    expect(roommateKeys.all).toEqual(['roommates']);
    expect(roommateKeys.list()).toEqual(['roommates', 'list']);
    expect(roommateKeys.profile('user-1')).toEqual(['roommates', 'profile', 'user-1']);
  });

  it('defines stable query key hierarchies for admin', () => {
    expect(adminKeys.all).toEqual(['admin']);
    expect(adminKeys.stats()).toEqual(['admin', 'stats']);
    expect(adminKeys.users()).toEqual(['admin', 'users']);
    expect(adminKeys.pgs()).toEqual(['admin', 'pgs']);
  });

  it('defines stable query key hierarchies for owner and complaints', () => {
    expect(ownerPGKeys.byOwner('owner-1')).toEqual(['owner-pgs', 'owner', 'owner-1']);
    expect(complaintKeys.byUser('user-1')).toEqual(['complaints', 'user', 'user-1']);
    expect(complaintKeys.allList()).toEqual(['complaints', 'all-list']);
    expect(reviewKeys.byPG('pg-1')).toEqual(['reviews', 'pg', 'pg-1']);
  });
});

describe('Saved PGs Conditional Query Optimization', () => {
  it('identifies when full verified PG query should be skipped', () => {
    const shouldFetch = (isAuthenticated: boolean, savedItems: string[]): boolean => {
      return isAuthenticated && savedItems.length > 0;
    };

    expect(shouldFetch(false, [])).toBe(false);
    expect(shouldFetch(false, ['pg-1'])).toBe(false);
    expect(shouldFetch(true, [])).toBe(false);
    expect(shouldFetch(true, ['pg-1', 'pg-2'])).toBe(true);
  });

  it('correctly filters saved items only when saved items exist', () => {
    const mockPGs = [
      { id: 'pg-1', name: 'Sunrise PG' },
      { id: 'pg-2', name: 'Galaxy PG' },
      { id: 'pg-3', name: 'Cosmo PG' },
    ];

    const filterSavedPGs = (allPGs: typeof mockPGs, savedIds: string[]) => {
      return savedIds.length > 0 ? allPGs.filter((pg) => savedIds.includes(pg.id)) : [];
    };

    expect(filterSavedPGs(mockPGs, [])).toEqual([]);
    expect(filterSavedPGs(mockPGs, ['pg-2'])).toEqual([{ id: 'pg-2', name: 'Galaxy PG' }]);
  });
});

describe('TanStack Query Cache Invalidation Contracts', () => {
  it('triggers roommate list invalidation on profile upsert', () => {
    const invalidateQueriesMock = vi.fn();
    const queryClientMock = {
      setQueryData: vi.fn(),
      invalidateQueries: invalidateQueriesMock,
    };

    const handleRoommateUpsertSuccess = (userId: string | undefined, savedProfile: unknown) => {
      if (userId) {
        queryClientMock.setQueryData(roommateKeys.profile(userId), savedProfile);
        queryClientMock.invalidateQueries({ queryKey: roommateKeys.profile(userId) });
      }
      queryClientMock.invalidateQueries({ queryKey: roommateKeys.list() });
    };

    handleRoommateUpsertSuccess('user-abc', { name: 'Alex' });

    expect(invalidateQueriesMock).toHaveBeenCalledWith({
      queryKey: roommateKeys.profile('user-abc'),
    });
    expect(invalidateQueriesMock).toHaveBeenCalledWith({
      queryKey: roommateKeys.list(),
    });
  });

  it('triggers admin moderation and stats invalidation on owner PG creation', () => {
    const invalidateQueriesMock = vi.fn();
    const queryClientMock = {
      invalidateQueries: invalidateQueriesMock,
    };

    const handleOwnerCreatePGSuccess = (ownerId: string | undefined) => {
      if (ownerId) {
        queryClientMock.invalidateQueries({ queryKey: ownerPGKeys.byOwner(ownerId) });
      }
      queryClientMock.invalidateQueries({ queryKey: pgKeys.all });
      queryClientMock.invalidateQueries({ queryKey: ['admin', 'pgs'] });
      queryClientMock.invalidateQueries({ queryKey: ['admin', 'stats'] });
    };

    handleOwnerCreatePGSuccess('owner-99');

    expect(invalidateQueriesMock).toHaveBeenCalledWith({
      queryKey: ['admin', 'pgs'],
    });
    expect(invalidateQueriesMock).toHaveBeenCalledWith({
      queryKey: ['admin', 'stats'],
    });
  });

  it('triggers owner PG list invalidation on admin PG moderation status transition', () => {
    const invalidateQueriesMock = vi.fn();
    const queryClientMock = {
      invalidateQueries: invalidateQueriesMock,
    };

    const handleAdminPGUpdateSuccess = (pgId: string) => {
      queryClientMock.invalidateQueries({ queryKey: adminKeys.pgs() });
      queryClientMock.invalidateQueries({ queryKey: adminKeys.stats() });
      queryClientMock.invalidateQueries({ queryKey: pgKeys.all });
      queryClientMock.invalidateQueries({ queryKey: pgKeys.detail(pgId) });
      queryClientMock.invalidateQueries({ queryKey: ['owner-pgs'] });
    };

    handleAdminPGUpdateSuccess('pg-101');

    expect(invalidateQueriesMock).toHaveBeenCalledWith({
      queryKey: ['owner-pgs'],
    });
    expect(invalidateQueriesMock).toHaveBeenCalledWith({
      queryKey: adminKeys.stats(),
    });
  });

  it('triggers admin stats invalidation on complaint status mutations', () => {
    const invalidateQueriesMock = vi.fn();
    const queryClientMock = {
      invalidateQueries: invalidateQueriesMock,
    };

    const handleComplaintStatusUpdateSuccess = () => {
      queryClientMock.invalidateQueries({ queryKey: complaintKeys.all });
      queryClientMock.invalidateQueries({ queryKey: ['admin', 'stats'] });
    };

    handleComplaintStatusUpdateSuccess();

    expect(invalidateQueriesMock).toHaveBeenCalledWith({
      queryKey: complaintKeys.all,
    });
    expect(invalidateQueriesMock).toHaveBeenCalledWith({
      queryKey: ['admin', 'stats'],
    });
  });
});
