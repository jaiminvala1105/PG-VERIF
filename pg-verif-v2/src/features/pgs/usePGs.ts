import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { getVerifiedPGs, getPGById } from './pgService';
import type { PG } from './types';

export const pgKeys = {
  all: ['pgs'] as const,
  verified: () => [...pgKeys.all, 'verified'] as const,
  details: () => [...pgKeys.all, 'detail'] as const,
  detail: (id: string) => [...pgKeys.details(), id] as const,
};

export interface UseVerifiedPGsOptions {
  enabled?: boolean;
}

export const useVerifiedPGs = (
  options?: UseVerifiedPGsOptions
): UseQueryResult<PG[], Error> => {
  return useQuery({
    queryKey: pgKeys.verified(),
    queryFn: getVerifiedPGs,
    enabled: options?.enabled ?? true,
  });
};

export const usePG = (id: string): UseQueryResult<PG | null, Error> => {
  return useQuery({
    queryKey: pgKeys.detail(id),
    queryFn: () => getPGById(id),
    enabled: Boolean(id && id.trim().length > 0),
  });
};
