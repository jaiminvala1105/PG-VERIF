import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import type { UserRole } from '@/features/auth/types';
import { Skeleton } from '@/components/ui';
import { getSafeRedirectPath, hasRequiredRole } from './routingUtils';

interface GuardProps {
  children?: React.ReactNode;
  allowedRoles?: UserRole[];
  redirectTo?: string;
}

const RouteLoadingFallback: React.FC = () => (
  <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
    <Skeleton className="h-10 w-48 rounded-lg" />
    <Skeleton className="h-64 w-full rounded-2xl" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Skeleton className="h-40 rounded-xl" />
      <Skeleton className="h-40 rounded-xl" />
      <Skeleton className="h-40 rounded-xl" />
    </div>
  </div>
);

/**
 * Private route guard: requires authentication and optional role membership.
 * Preserves the attempted location in `state.from` when redirecting to login.
 */
export const ProtectedRoute: React.FC<GuardProps> = ({
  children,
  allowedRoles,
  redirectTo = '/',
}) => {
  const { isAuthenticated, role, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <RouteLoadingFallback />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  if (!hasRequiredRole(role, allowedRoles)) {
    return <Navigate to={redirectTo} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};

export const AdminRoute: React.FC<Pick<GuardProps, 'children'>> = ({ children }) => (
  <ProtectedRoute allowedRoles={['admin']}>{children}</ProtectedRoute>
);

export const OwnerRoute: React.FC<Pick<GuardProps, 'children'>> = ({ children }) => (
  <ProtectedRoute allowedRoles={['owner']}>{children}</ProtectedRoute>
);

/**
 * Public-only route guard (login, sign-up, forgot-password):
 * redirects already-authenticated users to their intended destination or home.
 */
export const PublicOnlyRoute: React.FC<Pick<GuardProps, 'children'>> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <RouteLoadingFallback />;
  }

  if (isAuthenticated) {
    return <Navigate to={getSafeRedirectPath(location.state)} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};
