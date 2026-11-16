import { useQuery, useMutation, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { pgKeys } from '@/features/pgs/usePGs';
import { getReviewsByPGId, createOrUpdateReview, type CreateReviewParams } from './reviewsService';
import type { Review } from './types';

export const reviewKeys = {
  all: ['reviews'] as const,
  byPG: (pgId: string) => [...reviewKeys.all, 'pg', pgId] as const,
};

export const usePGReviews = (pgId: string): UseQueryResult<Review[], Error> => {
  return useQuery({
    queryKey: reviewKeys.byPG(pgId),
    queryFn: () => getReviewsByPGId(pgId),
    enabled: Boolean(pgId && pgId.trim().length > 0),
  });
};

export const useCreateReview = (pgId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: CreateReviewParams) => createOrUpdateReview(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.byPG(pgId) });
      queryClient.invalidateQueries({ queryKey: pgKeys.detail(pgId) });
    },
  });
};
