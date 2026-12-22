import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
} from '@tanstack/react-query';
import {
  getLeadsByOwnerId,
  updateLeadStatusByOwner,
  type UpdateLeadStatusByOwnerInput,
} from './leadsService';
import type { Lead } from './types';

export const leadKeys = {
  all: ['leads'] as const,
  byOwner: (ownerId: string) => [...leadKeys.all, 'owner', ownerId] as const,
};

export const useOwnerLeads = (
  ownerId: string | undefined
): UseQueryResult<Lead[], Error> => {
  return useQuery({
    queryKey: leadKeys.byOwner(ownerId || ''),
    queryFn: () => getLeadsByOwnerId(ownerId || ''),
    enabled: Boolean(ownerId && ownerId.trim().length > 0),
  });
};

export const useUpdateLeadStatusByOwner = (ownerId: string | undefined) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: Omit<UpdateLeadStatusByOwnerInput, 'ownerId'>) => {
      if (!ownerId) {
        throw new Error('Authentication required: ownerId is missing.');
      }
      return updateLeadStatusByOwner({
        ...input,
        ownerId,
      });
    },
    onMutate: async (input) => {
      if (!ownerId) return undefined;
      const key = leadKeys.byOwner(ownerId);
      await queryClient.cancelQueries({ queryKey: key });
      const previousLeads = queryClient.getQueryData<Lead[]>(key);
      if (previousLeads) {
        queryClient.setQueryData<Lead[]>(
          key,
          previousLeads.map((lead) =>
            lead.id === input.leadId
              ? { ...lead, status: input.nextStatus, updatedAt: new Date().toISOString() }
              : lead
          )
        );
      }
      return { previousLeads, key };
    },
    onError: (_err, _input, context) => {
      if (context?.previousLeads) {
        queryClient.setQueryData(context.key, context.previousLeads);
      }
    },
    onSettled: () => {
      if (ownerId) {
        queryClient.invalidateQueries({ queryKey: leadKeys.byOwner(ownerId) });
      }
    },
  });
};
