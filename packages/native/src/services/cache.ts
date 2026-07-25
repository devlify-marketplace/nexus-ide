/**
 * @nexus/native — High-Performance Native Cache Service
 *
 * Implements SQLite/memory backed key-value cache pools for ASTs, symbols, and dependencies.
 */

export type CacheCategory = 'symbol' | 'ast' | 'file' | 'dependency' | 'embedding' | 'workspace';

export interface CacheEntry<T> {
  key: string;
  value: T;
  category: CacheCategory;
  timestamp: number;
}

export class CacheService {
  private _db = new Map<string, CacheEntry<any>>();

  /** Set key-value cache payload */
  async put<T>(key: string, value: T, category: CacheCategory): Promise<void> {
    this._db.set(key, {
      key,
      value,
      category,
      timestamp: Date.now(),
    });
  }

  /** Retrieve cached payload */
  async get<T>(key: string): Promise<T | undefined> {
    const entry = this._db.get(key);
    if (!entry) return undefined;
    return entry.value as T;
  }

  /** Delete entry from cache */
  async invalidate(key: string): Promise<void> {
    this._db.delete(key);
  }

  /** Clear all entries in a category */
  async invalidateCategory(category: CacheCategory): Promise<void> {
    for (const [k, v] of this._db.entries()) {
      if (v.category === category) {
        this._db.delete(k);
      }
    }
  }

  size(): number {
    return this._db.size;
  }
}
