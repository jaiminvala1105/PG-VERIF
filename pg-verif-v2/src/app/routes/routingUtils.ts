import type { UserRole } from '@/features/auth/types';

interface RedirectState {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
}

/**
 * Extracts a safe internal redirect path from router location state.
 * Rejects protocol-relative URLs and prevents redirect loops to /auth/*.
 */
export const getSafeRedirectPath = (state: unknown, fallback = '/'): string => {
  if (!state || typeof state !== 'object') {
    return fallback;
  }

  const from = (state as RedirectState).from;
  if (!from || typeof from.pathname !== 'string') {
    return fallback;
  }

  const pathname = from.pathname.trim();
  if (!pathname.startsWith('/') || pathname.startsWith('//') || pathname.startsWith('/auth')) {
    return fallback;
  }

  const search = typeof from.search === 'string' ? from.search : '';
  const hash = typeof from.hash === 'string' ? from.hash : '';
  return `${pathname}${search}${hash}`;
};

/**
 * Checks whether the current user role satisfies optional route role constraints.
 */
export const hasRequiredRole = (
  role: UserRole | null | undefined,
  allowedRoles?: readonly UserRole[]
): boolean => {
  if (!allowedRoles || allowedRoles.length === 0) {
    return true;
  }
  return Boolean(role && allowedRoles.includes(role));
};
