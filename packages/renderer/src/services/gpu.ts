/**
 * @nexus/renderer — GPU Service
 *
 * Manages GPU device enumeration, command queue lifecycle,
 * texture caching, shader pipeline state, and VRAM budget tracking.
 */

export interface GpuDevice {
  index: number;
  name: string;
  vendor: 'nvidia' | 'amd' | 'intel' | 'apple' | 'unknown';
  vramBytes: number;
  supportsVulkan: boolean;
  supportsDirectX12: boolean;
  supportsMetal: boolean;
  supportsCUDA: boolean;
  supportsROCm: boolean;
}

export interface CommandQueue {
  id: number;
  type: 'graphics' | 'compute' | 'transfer';
  active: boolean;
}

export interface TextureEntry {
  id: string;
  width: number;
  height: number;
  format: 'rgba8' | 'r8' | 'depth32';
  sizeBytes: number;
  lastUsed: number;
}

export class GpuService {
  private _devices: GpuDevice[] = [];
  private _activeDevice: GpuDevice | null = null;
  private _queues        = new Map<number, CommandQueue>();
  private _textureCache  = new Map<string, TextureEntry>();
  private _nextQueueId   = 0;
  private _vramUsed      = 0;

  initialize(): void {
    this._devices = this._enumerateDevices();
    if (this._devices.length > 0) {
      this._activeDevice = this._devices[0];
    }
  }

  getDevices(): GpuDevice[] {
    return [...this._devices];
  }

  selectDevice(index: number): boolean {
    const device = this._devices[index];
    if (!device) return false;
    this._activeDevice = device;
    return true;
  }

  getActiveDevice(): GpuDevice | null {
    return this._activeDevice;
  }

  createCommandQueue(type: CommandQueue['type']): CommandQueue {
    const q: CommandQueue = { id: this._nextQueueId++, type, active: true };
    this._queues.set(q.id, q);
    return q;
  }

  destroyCommandQueue(id: number): void {
    this._queues.delete(id);
  }

  getActiveQueues(): CommandQueue[] {
    return Array.from(this._queues.values()).filter(q => q.active);
  }

  /** Cache a texture and track VRAM consumption */
  cacheTexture(id: string, width: number, height: number, format: TextureEntry['format']): TextureEntry {
    const bytesPerPixel = format === 'depth32' ? 4 : format === 'r8' ? 1 : 4;
    const sizeBytes     = width * height * bytesPerPixel;
    const entry: TextureEntry = { id, width, height, format, sizeBytes, lastUsed: Date.now() };
    this._textureCache.set(id, entry);
    this._vramUsed += sizeBytes;
    return entry;
  }

  evictTexture(id: string): boolean {
    const entry = this._textureCache.get(id);
    if (!entry) return false;
    this._vramUsed -= entry.sizeBytes;
    this._textureCache.delete(id);
    return true;
  }

  getVramUsed(): number {
    return this._vramUsed;
  }

  getAvailableVram(): number {
    return (this._activeDevice?.vramBytes ?? 0) - this._vramUsed;
  }

  private _enumerateDevices(): GpuDevice[] {
    return [
      {
        index: 0, name: 'NVIDIA GeForce RTX 4090', vendor: 'nvidia',
        vramBytes: 24 * 1024 * 1024 * 1024,
        supportsVulkan: true, supportsDirectX12: true, supportsMetal: false,
        supportsCUDA: true, supportsROCm: false,
      },
      {
        index: 1, name: 'AMD Radeon RX 7900 XTX', vendor: 'amd',
        vramBytes: 24 * 1024 * 1024 * 1024,
        supportsVulkan: true, supportsDirectX12: false, supportsMetal: false,
        supportsCUDA: false, supportsROCm: true,
      },
    ];
  }
}
