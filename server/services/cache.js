/**
 * Caching layer using node-cache
 */

import NodeCache from 'node-cache';
import dotenv from 'dotenv';

dotenv.config();

const cache = new NodeCache({
  stdTTL: parseInt(process.env.CACHE_TTL) || 86400, // 24 hours
  checkperiod: 3600, // Check for expired keys every hour
  useClones: false // Store references for performance
});

function getCacheKey(url) {
  // Normalize URL to consistent cache key
  try {
    const normalized = new URL(url);
    return `brand:${normalized.hostname}`;
  } catch {
    return `brand:${url}`;
  }
}

export function getCached(url) {
  if (process.env.ENABLE_CACHE !== 'true') {
    return null;
  }

  const key = getCacheKey(url);
  const cached = cache.get(key);

  if (cached) {
    console.log(`✓ Cache HIT for ${url}`);
    return {
      ...cached,
      fromCache: true
    };
  }

  console.log(`✗ Cache MISS for ${url}`);
  return null;
}

export function setCached(url, data) {
  if (process.env.ENABLE_CACHE !== 'true') {
    return;
  }

  const key = getCacheKey(url);
  cache.set(key, {
    ...data,
    cachedAt: new Date().toISOString()
  });

  console.log(`✓ Cached result for ${url}`);
}

export function clearCache(url = null) {
  if (url) {
    const key = getCacheKey(url);
    cache.del(key);
    console.log(`✓ Cleared cache for ${url}`);
  } else {
    cache.flushAll();
    console.log('✓ Cleared entire cache');
  }
}

export function getCacheStats() {
  const keys = cache.keys();
  return {
    keys: keys.length,
    stats: cache.getStats(),
    size: keys.reduce((size, key) => {
      const val = cache.get(key);
      return size + (val ? JSON.stringify(val).length : 0);
    }, 0)
  };
}
