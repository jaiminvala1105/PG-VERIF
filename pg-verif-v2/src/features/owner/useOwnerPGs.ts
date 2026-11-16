import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
} from '@tanstack/react-query';
import {
  getPGsByOwnerId,
  createOwnerPG,
  updateOwnerPG,
  type CreateOwnerPGInput,
  type UpdateOwnerPGInput,
} from './ownerPGService';
import { pgKeys } from '@/features/pgs/usePGs';
import type { PG } from '@/features/pgs/types';

export const ownerPGKeys = {
  all: ['owner-pgs'] as const,
  byOwner: (ownerId: string) => [...ownerPGKeys.all, 'owner', ownerId] as const,
  detail: (pgId: string) => [...ownerPGKeys.all, 'detail', pgId] as const,
};

export const useOwnerPGs = (
  ownerId: string | undefined
): UseQueryResult<PG[], Error> => {
  return useQuery({
    queryKey: ownerPGKeys.byOwner(ownerId || ''),
    queryFn: () => getPGsByOwnerId(ownerId || ''),
    enabled: Boolean(ownerId && ownerId.trim().length > 0),
  });
};

export const useCreateOwnerPG = (ownerId: string | undefined) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateOwnerPGInput) => {
      if (!ownerId) {
        throw new Error('Authentication required: ownerId is missing.');
      }
      return createOwnerPG(ownerId, input);
    },
    onSuccess: () => {
      if (ownerId) {
        queryClient.invalidateQueries({ queryKey: ownerPGKeys.byOwner(ownerId) });
      }
      queryClient.invalidateQueries({ queryKey: pgKeys.all });
      queryClient.invalidateQueries({ queryKey: ['admin', 'pgs'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
  });
};

export const useUpdateOwnerPG = (ownerId: string | undefined) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ pgId, data }: { pgId: string; data: UpdateOwnerPGInput }) => {
      if (!ownerId) {
        throw new Error('Authentication required: ownerId is missing.');
      }
      return updateOwnerPG(ownerId, pgId, data);
    },
    onSuccess: (_, variables) => {
      if (ownerId) {
        queryClient.invalidateQueries({ queryKey: ownerPGKeys.byOwner(ownerId) });
      }
      queryClient.invalidateQueries({ queryKey: pgKeys.detail(variables.pgId) });
      queryClient.invalidateQueries({ queryKey: pgKeys.all });
      queryClient.invalidateQueries({ queryKey: ['admin', 'pgs'] });
    },
  });
};
