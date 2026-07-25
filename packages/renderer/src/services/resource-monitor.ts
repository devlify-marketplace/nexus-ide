/**
 * @nexus/renderer — Resource Monitor Service
 *
 * Tracks real-time CPU, GPU, VRAM, Disk I/O, Network, and temperature metrics
 * and dynamically adapts workloads to stay within resource budgets.
 */

export interface ResourceSnapshot {
  timestamp: number;
  cpuPercent: number;
  gpuPercent: number;
  vramUsedBytes: number;
  vramTotalBytes: number;
  ramUsedBytes: number;
  diskReadMbSec: number;
  diskWriteMbSec: number;
  networkRxMbSec: number;
  networkTxMbSec: number;
  gpuTempCelsius: number;
  cpuTempCelsius: number;
  activeRenderFps: number;
}

export type ThrottleLevel = 'none' | 'mild' | 'moderate' | 'aggressive';

export class ResourceMonitorService {
  private _snapshots: ResourceSnapshot[] = [];
  private _maxSnapshots = 120; // 2-minute history at 1s intervals
  private _throttleLevel: ThrottleLevel = 'none';

  /** Record a new resource snapshot */
  record(snapshot: Omit<ResourceSnapshot, 'timestamp'>): ResourceSnapshot {
    const full: ResourceSnapshot = { ...snapshot, timestamp: Date.now() };
    this._snapshots.push(full);
    if (this._snapshots.length > this._maxSnapshots) {
      this._snapshots.shift();
    }
    this._throttleLevel = this._calculateThrottle(full);
    return full;
  }

  /** Get the latest resource snapshot */
  getLatest(): ResourceSnapshot | null {
    return this._snapshots[this._snapshots.length - 1] ?? null;
  }

  /** Get all recorded snapshots */
  getHistory(): ResourceSnapshot[] {
    return [...this._snapshots];
  }

  /** Current throttle recommendation based on resource pressure */
  getThrottleLevel(): ThrottleLevel {
    return this._throttleLevel;
  }

  /** Dynamically adjust target FPS based on GPU pressure */
  getRecommendedFps(): 30 | 60 | 120 {
    switch (this._throttleLevel) {
      case 'aggressive': return 30;
      case 'moderate':   return 60;
      default:           return 120;
    }
  }

  /** Average metric over recent N snapshots */
  averageCpu(lastN = 10): number {
    const slice = this._snapshots.slice(-lastN);
    if (slice.length === 0) return 0;
    return slice.reduce((s, x) => s + x.cpuPercent, 0) / slice.length;
  }

  averageGpu(lastN = 10): number {
    const slice = this._snapshots.slice(-lastN);
    if (slice.length === 0) return 0;
    return slice.reduce((s, x) => s + x.gpuPercent, 0) / slice.length;
  }

  private _calculateThrottle(snap: ResourceSnapshot): ThrottleLevel {
    const vramPressure = snap.vramTotalBytes > 0
      ? snap.vramUsedBytes / snap.vramTotalBytes
      : 0;

    if (snap.gpuPercent > 90 || vramPressure > 0.95 || snap.gpuTempCelsius > 85) return 'aggressive';
    if (snap.gpuPercent > 75 || vramPressure > 0.80 || snap.gpuTempCelsius > 75) return 'moderate';
    if (snap.gpuPercent > 50 || vramPressure > 0.60) return 'mild';
    return 'none';
  }
}
