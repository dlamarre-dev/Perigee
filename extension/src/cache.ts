/**
 * The engine's byte cache (src/engine/data.ts `ByteCache`) on the Cache Storage API: published files, keyed by
 * path and content hash, are not downloaded again each time the panel opens. Entries of older versions are
 * dropped when more than 64 are kept.
 */
import type { ByteCache } from '../../src/engine/data';

const NAME = 'perigee-live-tracker-data';
const MAX_ENTRIES = 64;
const url = (key: string): string => `https://cache.invalid/${encodeURIComponent(key)}`;

export function cacheStorage(): ByteCache | undefined {
  if (typeof caches === 'undefined') return undefined;
  const open = (): Promise<Cache> => caches.open(NAME);
  return {
    async get(key) {
      const hit = await (await open()).match(url(key)).catch(() => undefined);
      return hit ? hit.arrayBuffer() : undefined;
    },
    async set(key, bytes) {
      const cache = await open();
      await cache.put(url(key), new Response(bytes)).catch(() => undefined);
      const keys = await cache.keys();
      for (const old of keys.slice(0, Math.max(0, keys.length - MAX_ENTRIES))) await cache.delete(old);
    },
    async delete(key) {
      await (await open()).delete(url(key));
    },
  };
}
