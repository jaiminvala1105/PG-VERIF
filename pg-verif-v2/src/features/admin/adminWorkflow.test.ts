import { describe, it, expect } from 'vitest';
import {
  canAdminModifyUserRole,
  filterAdminUsers,
  paginateUsers,
} from './adminWorkflow';
import type { User } from '@/features/auth/types';

describe('Admin User Role Permissions & Validation', () => {
  it('allows promoting regular users to property owners', () => {
    const result = canAdminModifyUserRole('user', 'owner');
    expect(result.allowed).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  it('allows demoting property owners to regular users', () => {
    const result = canAdminModifyUserRole('owner', 'user');
    expect(result.allowed).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  it('strictly forbids assigning the admin role via user management', () => {
    const resultUserToAdmin = canAdminModifyUserRole('user', 'admin');
    expect(resultUserToAdmin.allowed).toBe(false);
    expect(resultUserToAdmin.reason).toContain('Admin role cannot be granted');

    const resultOwnerToAdmin = canAdminModifyUserRole('owner', 'admin');
    expect(resultOwnerToAdmin.allowed).toBe(false);
  });

  it('strictly protects existing administrators from role modification', () => {
    const resultAdminToUser = canAdminModifyUserRole('admin', 'user');
    expect(resultAdminToUser.allowed).toBe(false);
    expect(resultAdminToUser.reason).toContain('Administrator roles are protected');

    const resultAdminToOwner = canAdminModifyUserRole('admin', 'owner');
    expect(resultAdminToOwner.allowed).toBe(false);
  });

  it('rejects assigning identical roles', () => {
    const result = canAdminModifyUserRole('owner', 'owner');
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain('already assigned');
  });

  it('rejects unsupported target roles', () => {
    const result = canAdminModifyUserRole('user', 'superadmin');
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain('Invalid role');
  });
});

describe('Admin User Filtering & Search', () => {
  const mockUsers: User[] = [
    {
      uid: 'u-1',
      email: 'aarav@example.com',
      fullName: 'Aarav Patel',
      phoneNumber: '9876543210',
      role: 'user',
      city: 'Ahmedabad',
      savedItems: [],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    {
      uid: 'u-2',
      email: 'bhavik@residency.com',
      fullName: 'Bhavik Shah',
      phoneNumber: '9123456789',
      role: 'owner',
      city: 'Gandhinagar',
      savedItems: [],
      createdAt: '2026-02-01T00:00:00.000Z',
      updatedAt: '2026-02-01T00:00:00.000Z',
    },
    {
      uid: 'u-3',
      email: 'admin@platform.com',
      fullName: 'Chief Admin',
      phoneNumber: '9998887776',
      role: 'admin',
      city: 'Ahmedabad',
      savedItems: [],
      createdAt: '2026-01-15T00:00:00.000Z',
      updatedAt: '2026-01-15T00:00:00.000Z',
    },
  ];

  it('filters users by search term across name, email, phone, and city', () => {
    expect(filterAdminUsers(mockUsers, 'aarav', 'all')).toHaveLength(1);
    expect(filterAdminUsers(mockUsers, 'residency.com', 'all')).toHaveLength(1);
    expect(filterAdminUsers(mockUsers, '999888', 'all')).toHaveLength(1);
    expect(filterAdminUsers(mockUsers, 'Gandhinagar', 'all')).toHaveLength(1);
    expect(filterAdminUsers(mockUsers, 'Ahmedabad', 'all')).toHaveLength(2);
  });

  it('filters users by specific role', () => {
    expect(filterAdminUsers(mockUsers, '', 'user')).toHaveLength(1);
    expect(filterAdminUsers(mockUsers, '', 'owner')).toHaveLength(1);
    expect(filterAdminUsers(mockUsers, '', 'admin')).toHaveLength(1);
  });
});

describe('Admin User Pagination', () => {
  const usersList: User[] = Array.from({ length: 25 }, (_, i) => ({
    uid: `u-${i + 1}`,
    email: `user${i + 1}@domain.com`,
    fullName: `User ${i + 1}`,
    phoneNumber: `98765432${i.toString().padStart(2, '0')}`,
    role: 'user',
    savedItems: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));

  it('paginates users accurately according to page size', () => {
    const page1 = paginateUsers(usersList, 1, 10);
    expect(page1.items).toHaveLength(10);
    expect(page1.currentPage).toBe(1);
    expect(page1.totalPages).toBe(3);
    expect(page1.totalItems).toBe(25);
    expect(page1.items[0]?.uid).toBe('u-1');

    const page3 = paginateUsers(usersList, 3, 10);
    expect(page3.items).toHaveLength(5);
    expect(page3.currentPage).toBe(3);
    expect(page3.items[0]?.uid).toBe('u-21');
  });

  it('handles out of range pages gracefully', () => {
    const pageOut = paginateUsers(usersList, 999, 10);
    expect(pageOut.currentPage).toBe(3);
  });
});
