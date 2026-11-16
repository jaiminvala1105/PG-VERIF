import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'pg_compare_ids';
const MAX_COMPARE = 3;

// Broadcast custom event so multiple components on the page stay in sync
const dispatchCompareChange = (ids: string[]) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('pg_compare_change', { detail: ids }));
  }
};

const getStoredCompareIds = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
};

export const usePGComparison = () => {
  const [compareIds, setCompareIds] = useState<string[]>(getStoredCompareIds);
  const [limitWarning, setLimitWarning] = useState<string | null>(null);

  useEffect(() => {
    const handleStorage = () => {
      setCompareIds(getStoredCompareIds());
    };

    const handleCustom = (e: Event) => {
      const customEvent = e as CustomEvent<string[]>;
      setCompareIds(customEvent.detail || getStoredCompareIds());
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('pg_compare_change', handleCustom);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('pg_compare_change', handleCustom);
    };
  }, []);

  const addPGToCompare = useCallback(
    (pgId: string): boolean => {
      setLimitWarning(null);
      const current = getStoredCompareIds();
      if (current.includes(pgId)) return true;

      if (current.length >= MAX_COMPARE) {
        setLimitWarning(`You can compare a maximum of ${MAX_COMPARE} accommodations at a time.`);
        return false;
      }

      const next = [...current, pgId];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Safe fallback
      }
      setCompareIds(next);
      dispatchCompareChange(next);
      return true;
    },
    []
  );

  const removePGFromCompare = useCallback((pgId: string) => {
    setLimitWarning(null);
    const current = getStoredCompareIds();
    const next = current.filter((id) => id !== pgId);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Safe fallback
    }
    setCompareIds(next);
    dispatchCompareChange(next);
  }, []);

  const togglePGCompare = useCallback(
    (pgId: string): boolean => {
      const current = getStoredCompareIds();
      if (current.includes(pgId)) {
        removePGFromCompare(pgId);
        return false;
      } else {
        return addPGToCompare(pgId);
      }
    },
    [addPGToCompare, removePGFromCompare]
  );

  const clearAllCompare = useCallback(() => {
    setLimitWarning(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Safe fallback
    }
    setCompareIds([]);
    dispatchCompareChange([]);
  }, []);

  const isComparing = useCallback(
    (pgId: string): boolean => {
      return compareIds.includes(pgId);
    },
    [compareIds]
  );

  return {
    compareIds,
    isComparing,
    addPGToCompare,
    removePGFromCompare,
    togglePGCompare,
    clearAllCompare,
    limitWarning,
    clearWarning: () => setLimitWarning(null),
    maxCompare: MAX_COMPARE,
  };
};
