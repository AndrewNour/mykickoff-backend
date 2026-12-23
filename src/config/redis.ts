import Redis from 'ioredis';
import { env } from './env';

class MemoryCacheFallback {
  private store = new Map<string, { value: string; expiresAt: number }>();

  async get(key: string): Promise<string | null> {
    const item = this.store.get(key);
    if (!item) return null;
    if (item.expiresAt > 0 && Date.now() > item.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return item.value;
  }

  async set(key: string, value: string, _mode?: string, ttlSeconds?: number): Promise<'OK'> {
    const expiresAt = ttlSeconds ? Date.now() + ttlSeconds * 1000 : 0;
    this.store.set(key, { value, expiresAt });
    return 'OK';
  }

  async del(key: string): Promise<number> {
    return this.store.delete(key) ? 1 : 0;
  }
}

let redisClient: Redis | MemoryCacheFallback = new MemoryCacheFallback();

export function initRedis(): Redis | MemoryCacheFallback {
  if (env.REDIS_URL) {
    try {
      const client = new Redis(env.REDIS_URL, {
        maxRetriesPerRequest: 2,
        lazyConnect: true,
      });
      client.on('error', (err) => {
        console.warn('[Redis] Connection error, falling back to in-memory cache:', err.message);
      });
      client.connect().catch(() => {
        console.warn('[Redis] Unavailable; using in-memory cache fallback');
      });
      redisClient = client;
    } catch {
      console.warn('[Redis] Failed to initialize; using in-memory cache');
    }
  } else {
    console.log('[Cache] Using high-speed in-memory cache (set REDIS_URL for distributed Redis)');
  }
  return redisClient;
}

export function getCache(): Redis | MemoryCacheFallback {
  return redisClient;
}
