import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { getVerifiedPGs, getPGById, getPGsByIds } from './pgService';
import type { PG } from './types';

const CATALOG_STALE_TIME = 1000 * 60 * 10; // 10 minutes for rarely-changing catalog data

export const pgKeys = {
  all: ['pgs'] as const,
  verified: () => [...pgKeys.all, 'verified'] as const,
  details: () => [...pgKeys.all, 'detail'] as const,
  detail: (id: string) => [...pgKeys.details(), id] as const,
  byIds: (ids: string[]) => [...pgKeys.all, 'by-ids', ...ids] as const,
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
    staleTime: CATALOG_STALE_TIME,
    enabled: options?.enabled ?? true,
  });
};

export const usePG = (id: string): UseQueryResult<PG | null, Error> => {
  return useQuery({
    queryKey: pgKeys.detail(id),
    queryFn: () => getPGById(id),
    staleTime: CATALOG_STALE_TIME,
    enabled: Boolean(id && id.trim().length > 0),
  });
};

export interface UsePGsByIdsOptions {
  enabled?: boolean;
}

export const usePGsByIds = (
  ids: string[],
  options?: UsePGsByIdsOptions
): UseQueryResult<PG[], Error> => {
  const normalizedIds = Array.from(new Set(ids.map((id) => id.trim()).filter(Boolean)));
  return useQuery({
    queryKey: pgKeys.byIds(normalizedIds),
    queryFn: () => getPGsByIds(normalizedIds),
    staleTime: CATALOG_STALE_TIME,
    enabled: (options?.enabled ?? true) && normalizedIds.length > 0,
  });
};
