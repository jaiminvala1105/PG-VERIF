import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
} from '@tanstack/react-query';
import {
  getRoommateProfile,
  getAllRoommateProfiles,
  createOrUpdateRoommateProfile,
  type UpsertRoommateProfileInput,
} from './roommateProfileService';
import type { RoommateProfile } from './types';

export const roommateKeys = {
  all: ['roommates'] as const,
  profile: (userId: string) => [...roommateKeys.all, 'profile', userId] as const,
  list: () => [...roommateKeys.all, 'list'] as const,
};

export const useAllRoommateProfiles = (): UseQueryResult<RoommateProfile[], Error> => {
  return useQuery({
    queryKey: roommateKeys.list(),
    queryFn: () => getAllRoommateProfiles(),
    staleTime: 1000 * 60 * 10,
  });
};

export const useMyRoommateProfile = (
  userId: string | undefined
): UseQueryResult<RoommateProfile | null, Error> => {
  return useQuery({
    queryKey: roommateKeys.profile(userId || ''),
    queryFn: () => getRoommateProfile(userId || ''),
    enabled: Boolean(userId && userId.trim().length > 0),
  });
};

export const useUpsertRoommateProfile = (userId: string | undefined) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpsertRoommateProfileInput) => {
      if (!userId) {
        throw new Error('You must be signed in to save your profile.');
      }
      return createOrUpdateRoommateProfile(userId, input);
    },
    onMutate: async (input) => {
      if (!userId) return undefined;
      const profileKey = roommateKeys.profile(userId);
      await queryClient.cancelQueries({ queryKey: profileKey });
      const previousProfile = queryClient.getQueryData<RoommateProfile | null>(profileKey);
      if (previousProfile) {
        queryClient.setQueryData<RoommateProfile>(profileKey, {
          ...previousProfile,
          ...input,
          updatedAt: new Date().toISOString(),
        });
      }
      return { previousProfile, profileKey };
    },
    onError: (_err, _input, context) => {
      if (context && context.previousProfile !== undefined) {
        queryClient.setQueryData(context.profileKey, context.previousProfile);
      }
    },
    onSuccess: (savedProfile) => {
      if (userId) {
        queryClient.setQueryData(roommateKeys.profile(userId), savedProfile);
        queryClient.invalidateQueries({ queryKey: roommateKeys.profile(userId) });
      }
      queryClient.invalidateQueries({ queryKey: roommateKeys.list() });
    },
  });
};
