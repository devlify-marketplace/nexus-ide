/**
 * @nexus/renderer — Render Cache Service
 *
 * Manages texture, font, UI, shader, and GPU object caches
 * with LRU eviction and category-scoped invalidation.
 */

export type CacheCategory = 'texture' | 'font' | 'ui' | 'shader' | 'gpu';

export interface CacheEntry<T> {
  key: string;
  value: T;
  category: CacheCategory;
  sizeBytes: number;
  lastAccessed: number;
  hitCount: number;
}

export class RenderCacheService {
  private _cache = new Map<string, CacheEntry<unknown>>();
  private _budgetBytes: number;
  private _usedBytes = 0;

  constructor(budgetBytes = 512 * 1024 * 1024) { // 512 MB default
    this._budgetBytes = budgetBytes;
  }

  set<T>(key: string, value: T, category: CacheCategory, sizeBytes: number): void {
    // Evict LRU entries if over budget
    while (this._usedBytes + sizeBytes > this._budgetBytes && this._cache.size > 0) {
      this._evictLru();
    }

    if (this._cache.has(key)) {
      this._usedBytes -= this._cache.get(key)!.sizeBytes;
    }

    this._cache.set(key, {
      key, value, category, sizeBytes,
      lastAccessed: Date.now(),
      hitCount: 0,
    });
    this._usedBytes += sizeBytes;
  }

  get<T>(key: string): T | undefined {
    const entry = this._cache.get(key);
    if (!entry) return undefined;
    entry.lastAccessed = Date.now();
    entry.hitCount++;
    return entry.value as T;
  }

  has(key: string): boolean {
    return this._cache.has(key);
  }

  invalidate(key: string): boolean {
    const entry = this._cache.get(key);
    if (!entry) return false;
    this._usedBytes -= entry.sizeBytes;
    this._cache.delete(key);
    return true;
  }

  invalidateCategory(category: CacheCategory): number {
    let count = 0;
    for (const [key, entry] of this._cache) {
      if (entry.category === category) {
        this._usedBytes -= entry.sizeBytes;
        this._cache.delete(key);
        count++;
      }
    }
    return count;
  }

  getStats() {
    const totalHits = Array.from(this._cache.values()).reduce((s, e) => s + e.hitCount, 0);
    return {
      entries: this._cache.size,
      usedBytes: this._usedBytes,
      budgetBytes: this._budgetBytes,
      fillPercent: this._budgetBytes > 0 ? this._usedBytes / this._budgetBytes * 100 : 0,
      totalHits,
    };
  }

  private _evictLru(): void {
    let oldest: CacheEntry<unknown> | null = null;
    for (const entry of this._cache.values()) {
      if (!oldest || entry.lastAccessed < oldest.lastAccessed) {
        oldest = entry;
      }
    }
    if (oldest) {
      this._usedBytes -= oldest.sizeBytes;
      this._cache.delete(oldest.key);
    }
  }
}
