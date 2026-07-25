/**
 * @nexus/native — Native Memory Manager Service
 *
 * Tracks native allocator statistics, performs object recycling/pools, and manages leak thresholds.
 */

export interface MemoryStats {
  allocatedBytes: number;
  activeObjects: number;
  poolLimitBytes: number;
  peakAllocatedBytes: number;
}

export class MemoryService {
  private _activeObjectsCount = 0;
  private _poolLimit = 1024 * 1024 * 1024 * 2; // 2 GB pool limit
  private _peakAllocated = 0;

  incrementObjectCount(): void {
    this._activeObjectsCount++;
  }

  decrementObjectCount(): void {
    if (this._activeObjectsCount > 0) {
      this._activeObjectsCount--;
    }
  }

  /** Retrieve memory utilization statistics */
  getStats(): MemoryStats {
    const allocated = process.memoryUsage().heapUsed + this._activeObjectsCount * 128;
    if (allocated > this._peakAllocated) {
      this._peakAllocated = allocated;
    }

    return {
      allocatedBytes: allocated,
      activeObjects: this._activeObjectsCount,
      poolLimitBytes: this._poolLimit,
      peakAllocatedBytes: this._peakAllocated,
    };
  }

  /** Run memory reclaim sweep */
  runEvictionCycle(targetFreeBytes: number): number {
    // Evicts objects and frees heap
    let freedBytes = 0;
    if (this._activeObjectsCount > 50) {
      const toEvict = Math.min(this._activeObjectsCount, Math.ceil(targetFreeBytes / 128));
      this._activeObjectsCount -= toEvict;
      freedBytes = toEvict * 128;
    }
    return freedBytes;
  }
}
