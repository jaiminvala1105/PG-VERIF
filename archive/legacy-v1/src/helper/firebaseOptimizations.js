import { getDocs, query, limit, startAfter, orderBy as fbOrderBy, where } from 'firebase/firestore';

/**
 * Paginated query helper for Firestore
 * @param {Query} baseQuery - Base Firestore query
 * @param {Object} options - Query options
 * @param {number} options.pageSize - Number of documents per page (default: 20)
 * @param {string} options.orderBy - Field to order by (default: 'createdAt')
 * @param {string} options.orderDirection - 'asc' or 'desc' (default: 'desc')
 * @param {DocumentSnapshot} options.lastDoc - Last document from previous page
 * @returns {Promise<Object>} { docs, hasMore, lastDoc, fetchMore }
 */
export const paginatedQuery = async (baseQuery, options = {}) => {
  const {
    pageSize = 20,
    orderBy = 'createdAt',
    orderDirection = 'desc',
    lastDoc = null
  } = options;

  try {
    // Build query with ordering and limit
    let q = query(baseQuery, fbOrderBy(orderBy, orderDirection), limit(pageSize + 1));
    
    // If we have a last document, start after it
    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }

    const snapshot = await getDocs(q);
    const docs = [];
    
    // Check if there are more documents
    const hasMore = snapshot.docs.length > pageSize;
    
    // Get only the requested number of docs
    snapshot.docs.slice(0, pageSize).forEach(doc => {
      docs.push({ id: doc.id, ...doc.data() });
    });

    // Get the last document for pagination
    const newLastDoc = docs.length > 0 ? snapshot.docs[pageSize - 1] : null;

    return {
      docs,
      hasMore,
      lastDoc: newLastDoc,
      totalFetched: docs.length
    };
  } catch (error) {
    console.error('Error in paginatedQuery:', error);
    throw error;
  }
};

/**
 * Simple in-memory cache for Firestore queries
 * Cache expires after specified duration
 */
class QueryCache {
  constructor() {
    this.cache = new Map();
    this.timestamps = new Map();
  }

  /**
   * Get cached data if it exists and is not expired
   * @param {string} key - Cache key
   * @param {number} maxAge - Max age in milliseconds (default: 5 minutes)
   * @returns {any|null} Cached data or null
   */
  get(key, maxAge = 5 * 60 * 1000) {
    if (!this.cache.has(key)) return null;
    
    const timestamp = this.timestamps.get(key);
    const now = Date.now();
    
    if (now - timestamp > maxAge) {
      // Cache expired
      this.cache.delete(key);
      this.timestamps.delete(key);
      return null;
    }
    
    return this.cache.get(key);
  }

  /**
   * Set cache data
   * @param {string} key - Cache key
   * @param {any} data - Data to cache
   */
  set(key, data) {
    this.cache.set(key, data);
    this.timestamps.set(key, Date.now());
  }

  /**
   * Clear specific cache key
   * @param {string} key - Cache key
   */
  clear(key) {
    this.cache.delete(key);
    this.timestamps.delete(key);
  }

  /**
   * Clear all cache
   */
  clearAll() {
    this.cache.clear();
    this.timestamps.clear();
  }
}

// Export singleton instance
export const queryCache = new QueryCache();

/**
 * Fetch documents with caching
 * @param {string} cacheKey - Unique cache key
 * @param {Function} fetchFn - Function that returns a promise with data
 * @param {number} maxAge - Cache max age in milliseconds
 * @returns {Promise<any>} Cached or fresh data
 */
export const cachedQuery = async (cacheKey, fetchFn, maxAge = 5 * 60 * 1000) => {
  // Check cache first
  const cached = queryCache.get(cacheKey, maxAge);
  if (cached) {
    console.log(`📦 Cache hit for: ${cacheKey}`);
    return cached;
  }

  console.log(`🔄 Cache miss, fetching: ${cacheKey}`);
  const data = await fetchFn();
  queryCache.set(cacheKey, data);
  return data;
};

/**
 * Batch fetch documents by IDs
 * Firebase 'in' queries support max 10 items, so we batch them
 * @param {Collection} collection - Firestore collection reference
 * @param {Array<string>} ids - Array of document IDs
 * @param {number} batchSize - Batch size (max 10 for 'in' queries)
 * @returns {Promise<Array>} Array of documents
 */
export const batchFetchByIds = async (collection, ids, batchSize = 10) => {
  if (!ids || ids.length === 0) return [];

  const batches = [];
  for (let i = 0; i < ids.length; i += batchSize) {
    batches.push(ids.slice(i, i + batchSize));
  }

  try {
    const results = await Promise.all(
      batches.map(async (batch) => {
        const q = query(collection, where('__name__', 'in', batch));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      })
    );

    return results.flat();
  } catch (error) {
    console.error('Error in batchFetchByIds:', error);
    throw error;
  }
};

/**
 * Hook-like function to manage listener lifecycle
 * Returns an unsubscribe function that should be called on cleanup
 * @param {Function} subscribeFn - Function that sets up the listener and returns unsubscribe
 * @param {Array} dependencies - Dependencies array (like useEffect)
 * @returns {Function} Cleanup function
 */
export const managedListener = (subscribeFn, dependencies = []) => {
  let unsubscribe = null;

  const setup = () => {
    cleanup();
    unsubscribe = subscribeFn();
  };

  const cleanup = () => {
    if (unsubscribe && typeof unsubscribe === 'function') {
      unsubscribe();
      unsubscribe = null;
    }
  };

  // Setup immediately
  setup();

  // Return cleanup function
  return cleanup;
};

/**
 * Get limited query with common defaults
 * @param {Query} baseQuery - Base query
 * @param {number} limitCount - Limit (default: 20)
 * @param {string} orderByField - Field to order by
 * @param {string} direction - 'asc' or 'desc' (default: 'desc')
 * @returns {Query} Modified query
 */
export const limitedQuery = (baseQuery, limitCount = 20, orderByField = 'createdAt', direction = 'desc') => {
  return query(baseQuery, fbOrderBy(orderByField, direction), limit(limitCount));
};

/**
 * Debounce function for search queries
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export const debounce = (func, wait = 300) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};
