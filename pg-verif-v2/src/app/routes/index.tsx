/* eslint-disable react-refresh/only-export-components */
import React, { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RootLayout } from '../layout/RootLayout';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { RouteErrorPage } from '../pages/RouteErrorPage';
import { PublicOnlyRoute, ProtectedRoute, OwnerRoute, AdminRoute } from './guards';
import { Skeleton } from '@/components/ui';

const PageLoadingFallback: React.FC = () => (
  <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
    <Skeleton className="h-10 w-48 rounded-lg" />
    <Skeleton className="h-64 w-full rounded-2xl" />
  </div>
);

const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={<PageLoadingFallback />}>
    <Component />
  </Suspense>
);

// Lazy-loaded routes for code splitting
const ExplorePage = lazy(() =>
  import('../pages/ExplorePage').then((m) => ({ default: m.ExplorePage }))
);
const CityPGsPage = lazy(() =>
  import('@/features/pgs/components/CityPGsPage').then((m) => ({ default: m.CityPGsPage }))
);
const PGDetailPage = lazy(() =>
  import('@/features/pgs/components/PGDetailPage').then((m) => ({ default: m.PGDetailPage }))
);
const ComparePGsPage = lazy(() =>
  import('@/features/pgs/components/ComparePGsPage').then((m) => ({ default: m.ComparePGsPage }))
);
const SavedPGsPage = lazy(() =>
  import('@/features/pgs/components/SavedPGsPage').then((m) => ({ default: m.SavedPGsPage }))
);
const FindRoommatesPage = lazy(() =>
  import('@/features/roommates/components/FindRoommatesPage').then((m) => ({ default: m.FindRoommatesPage }))
);
const MyRoommateProfilePage = lazy(() =>
  import('@/features/roommates/components/MyRoommateProfilePage').then((m) => ({ default: m.MyRoommateProfilePage }))
);
const MyComplaintsPage = lazy(() =>
  import('@/features/complaints/components/MyComplaintsPage').then((m) => ({ default: m.MyComplaintsPage }))
);
const OwnerComplaintsPage = lazy(() =>
  import('@/features/complaints/components/OwnerComplaintsPage').then((m) => ({ default: m.OwnerComplaintsPage }))
);
const AdminComplaintsPage = lazy(() =>
  import('@/features/complaints/components/AdminComplaintsPage').then((m) => ({ default: m.AdminComplaintsPage }))
);

const OwnerLayout = lazy(() =>
  import('@/features/owner/components/OwnerLayout').then((m) => ({ default: m.OwnerLayout }))
);
const OwnerDashboardPage = lazy(() =>
  import('@/features/owner/components/OwnerDashboardPage').then((m) => ({ default: m.OwnerDashboardPage }))
);
const OwnerPGsPage = lazy(() =>
  import('@/features/owner/components/OwnerPGsPage').then((m) => ({ default: m.OwnerPGsPage }))
);
const OwnerLeadsPage = lazy(() =>
  import('@/features/owner/components/OwnerLeadsPage').then((m) => ({ default: m.OwnerLeadsPage }))
);

const AdminLayout = lazy(() =>
  import('@/features/admin/components/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminDashboardPage = lazy(() =>
  import('@/features/admin/components/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminUsersPage = lazy(() =>
  import('@/features/admin/components/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminPGsPage = lazy(() =>
  import('@/features/admin/components/AdminPGsPage').then((m) => ({ default: m.AdminPGsPage }))
);

const LoginPage = lazy(() =>
  import('@/features/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const SignupPage = lazy(() =>
  import('@/features/auth/SignupPage').then((m) => ({ default: m.SignupPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('@/features/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const PrivacyPage = lazy(() =>
  import('../pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazy(() =>
  import('../pages/TermsPage').then((m) => ({ default: m.TermsPage }))
);

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'explore', element: withSuspense(ExplorePage) },
      { path: 'pgs', element: withSuspense(CityPGsPage) },
      { path: 'pgs/:citySlug', element: withSuspense(CityPGsPage) },
      { path: 'pgs/:citySlug/:categorySlug', element: withSuspense(CityPGsPage) },
      { path: 'explore/:id', element: withSuspense(PGDetailPage) },
      { path: 'compare-pgs', element: withSuspense(ComparePGsPage) },
      { path: 'find-roommates', element: withSuspense(FindRoommatesPage) },
      { path: 'privacy', element: withSuspense(PrivacyPage) },
      { path: 'terms', element: withSuspense(TermsPage) },
      {
        path: 'saved-pgs',
        element: (
          <ProtectedRoute>
            {withSuspense(SavedPGsPage)}
          </ProtectedRoute>
        ),
      },
      {
        path: 'my-roommate-profile',
        element: (
          <ProtectedRoute>
            {withSuspense(MyRoommateProfilePage)}
          </ProtectedRoute>
        ),
      },
      {
        path: 'my-complaints',
        element: (
          <ProtectedRoute>
            {withSuspense(MyComplaintsPage)}
          </ProtectedRoute>
        ),
      },
      {
        path: 'owner',
        element: (
          <OwnerRoute>
            {withSuspense(OwnerLayout)}
          </OwnerRoute>
        ),
        children: [
          { index: true, element: withSuspense(OwnerDashboardPage) },
          { path: 'pgs', element: withSuspense(OwnerPGsPage) },
          { path: 'complaints', element: withSuspense(OwnerComplaintsPage) },
          { path: 'leads', element: withSuspense(OwnerLeadsPage) },
        ],
      },
      {
        path: 'admin',
        element: (
          <AdminRoute>
            {withSuspense(AdminLayout)}
          </AdminRoute>
        ),
        children: [
          { index: true, element: withSuspense(AdminDashboardPage) },
          { path: 'pgs', element: withSuspense(AdminPGsPage) },
          { path: 'users', element: withSuspense(AdminUsersPage) },
          { path: 'complaints', element: withSuspense(AdminComplaintsPage) },
        ],
      },
      {
        path: 'auth',
        element: <PublicOnlyRoute />,
        children: [
          { path: 'login', element: withSuspense(LoginPage) },
          { path: 'sign-up', element: withSuspense(SignupPage) },
          { path: 'forgot-password', element: withSuspense(ForgotPasswordPage) },
        ],
      },
      // Backward compatibility redirects
      { path: 'login', element: <Navigate to="/auth/login" replace /> },
      { path: 'signup', element: <Navigate to="/auth/sign-up" replace /> },
      { path: 'forgot-password', element: <Navigate to="/auth/forgot-password" replace /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

