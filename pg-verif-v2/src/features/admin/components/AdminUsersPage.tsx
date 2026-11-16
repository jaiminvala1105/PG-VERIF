import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  Shield,
  ShieldCheck,
  Building,
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { Button, Skeleton } from '@/components/ui';
import { useAuth } from '@/features/auth';
import type { User, UserRole } from '@/features/auth/types';
import type { ManageableUserRole } from '../types';
import { useAdminUsers, useUpdateUserRoleByAdmin } from '../useAdmin';
import { filterAdminUsers, paginateUsers } from '../adminWorkflow';

export const AdminUsersPage: React.FC = () => {
  const { user: currentAdmin } = useAuth();
  const adminId = currentAdmin?.uid;

  const { data: users = [], isLoading, isError, error, refetch } = useAdminUsers();
  const updateRoleMutation = useUpdateUserRoleByAdmin(adminId);

  // Filters & Pagination State
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Confirmation modal / inline prompt state
  const [targetUser, setTargetUser] = useState<User | null>(null);
  const [targetNewRole, setTargetNewRole] = useState<ManageableUserRole | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return filterAdminUsers(users, searchQuery, roleFilter);
  }, [users, searchQuery, roleFilter]);

  // Paginated Users
  const paginationResult = useMemo(() => {
    return paginateUsers(filteredUsers, currentPage, pageSize);
  }, [filteredUsers, currentPage, pageSize]);

  const handleOpenConfirm = (user: User, newRole: ManageableUserRole) => {
    setTargetUser(user);
    setTargetNewRole(newRole);
    setActionError(null);
  };

  const handleCloseConfirm = () => {
    setTargetUser(null);
    setTargetNewRole(null);
    setActionError(null);
  };

  const handleConfirmRoleChange = async () => {
    if (!targetUser || !targetNewRole || !adminId) return;

    setActionError(null);
    setSuccessMessage(null);

    try {
      await updateRoleMutation.mutateAsync({
        targetUserId: targetUser.uid,
        newRole: targetNewRole,
      });

      setSuccessMessage(
        `Successfully updated role for ${targetUser.fullName || targetUser.email} to "${targetNewRole}".`
      );
      handleCloseConfirm();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to update user role.'
      );
    }
  };

  const renderRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
            <ShieldCheck className="h-3 w-3" />
            <span>Admin</span>
          </span>
        );
      case 'owner':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
            <Building className="h-3 w-3" />
            <span>Property Owner</span>
          </span>
        );
      case 'user':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
            <UserIcon className="h-3 w-3 text-slate-500" />
            <span>Tenant / User</span>
          </span>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Failed to load users
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {error instanceof Error ? error.message : 'Please check your connection and retry.'}
        </p>
        <div className="mt-6">
          <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-2">
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
            <Users className="h-4 w-4" />
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            User Directory & Roles
          </h1>
        </div>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          View all registered accounts, verify details, and manage role transitions between regular Users and Property Owners.
        </p>
      </div>

      {successMessage && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 border border-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            className="text-xs text-emerald-600 hover:text-emerald-900 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-white p-3 border border-slate-200 shadow-xs">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by name, email, phone number, or city..."
            className="w-full rounded-lg border-0 bg-transparent pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0"
          />
        </div>

        <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-slate-100 pt-2 sm:pt-0 sm:pl-3">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Filter className="h-3 w-3" />
            <span>Role:</span>
          </span>
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as 'all' | UserRole);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-100 focus:border-purple-600"
          >
            <option value="all">All Roles ({users.length})</option>
            <option value="user">Users only</option>
            <option value="owner">Owners only</option>
            <option value="admin">Admins only</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th scope="col" className="px-5 py-3.5">
                  User Details
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Contact Information
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Current Role
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Joined Platform
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
                  Role Management
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginationResult.items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-slate-400">
                    No users found matching your search and filter criteria.
                  </td>
                </tr>
              ) : (
                paginationResult.items.map((u) => {
                  const isSelf = u.uid === adminId;

                  return (
                    <tr
                      key={u.uid}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      {/* Name & Location */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700 font-bold text-xs uppercase">
                            {u.fullName?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-2">
                              <span>{u.fullName || 'Unnamed User'}</span>
                              {isSelf && (
                                <span className="text-[10px] font-semibold text-purple-700 bg-purple-100 px-1.5 py-0.2 rounded">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                              {u.city ? (
                                <>
                                  <MapPin className="h-3 w-3" />
                                  <span>{u.city}</span>
                                </>
                              ) : (
                                <span>City not provided</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Contact Info */}
                      <td className="px-5 py-4">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                            <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span className="truncate max-w-[200px]">{u.email}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                            <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                            <span>{u.phoneNumber || 'Phone not set'}</span>
                          </div>
                        </div>
                      </td>

                      {/* Current Role */}
                      <td className="px-5 py-4">{renderRoleBadge(u.role)}</td>

                      {/* Created Date */}
                      <td className="px-5 py-4 text-slate-500 text-[11px]">
                        {new Date(u.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>

                      {/* Role Actions */}
                      <td className="px-5 py-4 text-right">
                        {u.role === 'admin' ? (
                          <span className="text-[11px] font-medium text-slate-400 italic">
                            Protected Administrator
                          </span>
                        ) : u.role === 'user' ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={updateRoleMutation.isPending}
                            onClick={() => handleOpenConfirm(u, 'owner')}
                            className="text-xs border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                          >
                            <span>Promote to Owner</span>
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={updateRoleMutation.isPending}
                            onClick={() => handleOpenConfirm(u, 'user')}
                            className="text-xs border-slate-300 text-slate-700 hover:bg-slate-100"
                          >
                            <span>Demote to User</span>
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {paginationResult.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3 bg-white text-xs text-slate-500">
            <div>
              Showing{' '}
              <span className="font-semibold text-slate-900">
                {(paginationResult.currentPage - 1) * pageSize + 1}
              </span>{' '}
              to{' '}
              <span className="font-semibold text-slate-900">
                {Math.min(
                  paginationResult.currentPage * pageSize,
                  paginationResult.totalItems
                )}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-slate-900">
                {paginationResult.totalItems}
              </span>{' '}
              users
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={paginationResult.currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="gap-1 px-2.5 py-1 text-xs"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </Button>

              <span className="font-medium text-slate-700">
                Page {paginationResult.currentPage} of {paginationResult.totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={paginationResult.currentPage >= paginationResult.totalPages}
                onClick={() =>
                  setCurrentPage((p) =>
                    Math.min(paginationResult.totalPages, p + 1)
                  )
                }
                className="gap-1 px-2.5 py-1 text-xs"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Role Change Confirmation Modal */}
      {targetUser && targetNewRole && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Shield className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Confirm User Role Update
                </h3>
                <span className="text-xs text-slate-500">Security Access Modification</span>
              </div>
            </div>

            {actionError && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-800 border border-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                <span>{actionError}</span>
              </div>
            )}

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to change the role of{' '}
              <strong className="text-slate-900">
                {targetUser.fullName || targetUser.email}
              </strong>{' '}
              from{' '}
              <span className="font-semibold text-slate-700 uppercase">
                {targetUser.role}
              </span>{' '}
              to{' '}
              <span className="font-bold text-purple-700 uppercase">
                {targetNewRole}
              </span>
              ?
            </p>

            <div className="rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500 border border-slate-100">
              Identity fields (UID, email, and authentication credentials) will remain strictly immutable.
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={updateRoleMutation.isPending}
                onClick={handleCloseConfirm}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={updateRoleMutation.isPending}
                aria-busy={updateRoleMutation.isPending}
                onClick={handleConfirmRoleChange}
                className="gap-1.5 bg-purple-600 hover:bg-purple-700"
              >
                {updateRoleMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Updating Role...</span>
                  </>
                ) : (
                  <span>Confirm Role Change</span>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
