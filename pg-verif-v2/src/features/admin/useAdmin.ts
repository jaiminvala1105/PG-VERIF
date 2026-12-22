import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
} from '@tanstack/react-query';
import {
  getAdminDashboardStats,
  getAllUsers,
  updateUserRoleByAdmin,
} from './adminService';
import {
  getAllPGsForAdmin,
  updatePGStatusByAdmin,
} from './adminPGService';
import type { AdminDashboardStats, ManageableUserRole } from './types';
import type { User } from '@/features/auth/types';
import type { PG, PGStatus } from '@/features/pgs/types';
import { pgKeys } from '@/features/pgs/usePGs';

export const adminKeys = {
  all: ['admin'] as const,
  stats: () => [...adminKeys.all, 'stats'] as const,
  users: () => [...adminKeys.all, 'users'] as const,
  pgs: () => [...adminKeys.all, 'pgs'] as const,
};

export const useAdminDashboardStats = (): UseQueryResult<
  AdminDashboardStats,
  Error
> => {
  return useQuery({
    queryKey: adminKeys.stats(),
    queryFn: getAdminDashboardStats,
  });
};

export const useAdminUsers = (): UseQueryResult<User[], Error> => {
  return useQuery({
    queryKey: adminKeys.users(),
    queryFn: getAllUsers,
  });
};

export const useUpdateUserRoleByAdmin = (adminId: string | undefined) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      targetUserId,
      newRole,
    }: {
      targetUserId: string;
      newRole: ManageableUserRole;
    }) => {
      if (!adminId) {
        throw new Error('Authentication required: adminId is required.');
      }
      return updateUserRoleByAdmin({
        adminId,
        targetUserId,
        newRole,
      });
    },
    onMutate: async ({ targetUserId, newRole }) => {
      await queryClient.cancelQueries({ queryKey: adminKeys.users() });
      const previousUsers = queryClient.getQueryData<User[]>(adminKeys.users());
      if (previousUsers) {
        queryClient.setQueryData<User[]>(
          adminKeys.users(),
          previousUsers.map((u) => (u.uid === targetUserId ? { ...u, role: newRole } : u))
        );
      }
      return { previousUsers };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData(adminKeys.users(), context.previousUsers);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.users() });
      queryClient.invalidateQueries({ queryKey: adminKeys.stats() });
    },
  });
};

export const useAdminPGs = (): UseQueryResult<PG[], Error> => {
  return useQuery({
    queryKey: adminKeys.pgs(),
    queryFn: getAllPGsForAdmin,
  });
};

export const useUpdatePGStatusByAdmin = (adminId: string | undefined) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      pgId,
      newStatus,
    }: {
      pgId: string;
      newStatus: PGStatus;
    }) => {
      if (!adminId) {
        throw new Error('Authentication required: adminId is required.');
      }
      return updatePGStatusByAdmin({
        adminId,
        pgId,
        newStatus,
      });
    },
    onMutate: async ({ pgId, newStatus }) => {
      await queryClient.cancelQueries({ queryKey: adminKeys.pgs() });
      const previousPGs = queryClient.getQueryData<PG[]>(adminKeys.pgs());
      if (previousPGs) {
        queryClient.setQueryData<PG[]>(
          adminKeys.pgs(),
          previousPGs.map((pg) => (pg.id === pgId ? { ...pg, status: newStatus } : pg))
        );
      }
      return { previousPGs };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousPGs) {
        queryClient.setQueryData(adminKeys.pgs(), context.previousPGs);
      }
    },
    onSettled: (_, __, variables) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.pgs() });
      queryClient.invalidateQueries({ queryKey: adminKeys.stats() });
      queryClient.invalidateQueries({ queryKey: pgKeys.all });
      queryClient.invalidateQueries({ queryKey: pgKeys.detail(variables.pgId) });
      queryClient.invalidateQueries({ queryKey: ['owner-pgs'] });
    },
  });
};

