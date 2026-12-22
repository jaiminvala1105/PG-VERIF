import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
} from '@tanstack/react-query';
import {
  getComplaintsByUserId,
  getComplaintsByOwnerId,
  getAllComplaints,
  createComplaint,
  updateComplaintStatusByOwner,
  updateComplaintStatusByAdmin,
  type CreateComplaintInput,
  type UpdateComplaintStatusByOwnerInput,
  type UpdateComplaintStatusByAdminInput,
} from './complaintsService';
import type { Complaint } from './types';

export const complaintKeys = {
  all: ['complaints'] as const,
  allList: () => [...complaintKeys.all, 'all-list'] as const,
  byUser: (userId: string) => [...complaintKeys.all, 'user', userId] as const,
  byOwner: (ownerId: string) => [...complaintKeys.all, 'owner', ownerId] as const,
};

export const useUserComplaints = (
  userId: string | undefined
): UseQueryResult<Complaint[], Error> => {
  return useQuery({
    queryKey: complaintKeys.byUser(userId || ''),
    queryFn: () => getComplaintsByUserId(userId || ''),
    enabled: Boolean(userId && userId.trim().length > 0),
  });
};

export const useOwnerComplaints = (
  ownerId: string | undefined
): UseQueryResult<Complaint[], Error> => {
  return useQuery({
    queryKey: complaintKeys.byOwner(ownerId || ''),
    queryFn: () => getComplaintsByOwnerId(ownerId || ''),
    enabled: Boolean(ownerId && ownerId.trim().length > 0),
  });
};

export const useAllComplaints = (): UseQueryResult<Complaint[], Error> => {
  return useQuery({
    queryKey: complaintKeys.allList(),
    queryFn: () => getAllComplaints(),
  });
};

export const useCreateComplaint = (userId: string | undefined) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateComplaintInput) => createComplaint(input),
    onSuccess: () => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: complaintKeys.byUser(userId) });
      }
      queryClient.invalidateQueries({ queryKey: complaintKeys.all });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
  });
};

export const useUpdateComplaintStatusByOwner = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateComplaintStatusByOwnerInput) =>
      updateComplaintStatusByOwner(input),
    onMutate: async (input) => {
      const key = complaintKeys.byOwner(input.ownerId);
      await queryClient.cancelQueries({ queryKey: key });
      const previousComplaints = queryClient.getQueryData<Complaint[]>(key);
      if (previousComplaints) {
        queryClient.setQueryData<Complaint[]>(
          key,
          previousComplaints.map((c) =>
            c.id === input.complaintId
              ? { ...c, status: input.nextStatus, updatedAt: new Date().toISOString() }
              : c
          )
        );
      }
      return { previousComplaints, key };
    },
    onError: (_err, _input, context) => {
      if (context?.previousComplaints) {
        queryClient.setQueryData(context.key, context.previousComplaints);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: complaintKeys.all });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
  });
};

export const useUpdateComplaintStatusByAdmin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateComplaintStatusByAdminInput) =>
      updateComplaintStatusByAdmin(input),
    onMutate: async (input) => {
      const key = complaintKeys.allList();
      await queryClient.cancelQueries({ queryKey: key });
      const previousComplaints = queryClient.getQueryData<Complaint[]>(key);
      if (previousComplaints) {
        queryClient.setQueryData<Complaint[]>(
          key,
          previousComplaints.map((c) =>
            c.id === input.complaintId
              ? { ...c, status: input.nextStatus, updatedAt: new Date().toISOString() }
              : c
          )
        );
      }
      return { previousComplaints, key };
    },
    onError: (_err, _input, context) => {
      if (context?.previousComplaints) {
        queryClient.setQueryData(context.key, context.previousComplaints);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: complaintKeys.all });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
  });
};


