import type { User, UserRole } from '@/features/auth/types';

export interface RoleChangeValidationResult {
  allowed: boolean;
  reason?: string;
}

/**
 * Validates whether an administrator is permitted to modify a user's role.
 * In accordance with Phase 7.4 security requirements:
 * - Admin cannot assign or remove the 'admin' role.
 * - Current administrators cannot have their roles downgraded or altered.
 * - Allowed target roles are strictly 'user' and 'owner'.
 */
export const canAdminModifyUserRole = (
  currentRole: UserRole,
  targetNewRole: string
): RoleChangeValidationResult => {
  if (currentRole === 'admin') {
    return {
      allowed: false,
      reason: 'Security Violation: Administrator roles are protected and cannot be altered.',
    };
  }

  if (targetNewRole === 'admin') {
    return {
      allowed: false,
      reason: 'Security Violation: Admin role cannot be granted through the user management interface.',
    };
  }

  if (targetNewRole !== 'user' && targetNewRole !== 'owner') {
    return {
      allowed: false,
      reason: `Invalid role: "${targetNewRole}". Permitted roles are "user" and "owner".`,
    };
  }

  if (currentRole === targetNewRole) {
    return {
      allowed: false,
      reason: `User is already assigned the "${currentRole}" role.`,
    };
  }

  return { allowed: true };
};

export const filterAdminUsers = (
  users: User[],
  searchQuery: string,
  roleFilter: 'all' | UserRole
): User[] => {
  const query = searchQuery.trim().toLowerCase();

  return users.filter((u) => {
    const matchesSearch =
      query === '' ||
      u.fullName.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      (u.phoneNumber && u.phoneNumber.toLowerCase().includes(query)) ||
      (u.city && u.city.toLowerCase().includes(query));

    const matchesRole = roleFilter === 'all' || u.role === roleFilter;

    return matchesSearch && matchesRole;
  });
};

export const paginateUsers = (
  users: User[],
  page: number,
  pageSize: number
): {
  items: User[];
  totalPages: number;
  currentPage: number;
  totalItems: number;
} => {
  const totalItems = users.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const items = users.slice(startIndex, startIndex + pageSize);

  return {
    items,
    totalPages,
    currentPage,
    totalItems,
  };
};
