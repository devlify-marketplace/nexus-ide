/**
 * @nexus/ai-cloud — GPU Resource Manager
 */

export interface GpuResource {
  id: string;
  name: string;
  vendor: 'NVIDIA' | 'AMD' | 'Apple' | 'Intel';
  totalVramBytes: number;
  allocatedVramBytes: number;
  temperatureCelsius: number;
  allocatedToTask?: string;
}

export class GpuResourceManager {
  private _gpus = new Map<string, GpuResource>();

  constructor() {
    this.discoverGpus();
  }

  discoverGpus(): GpuResource[] {
    const defaultGpus: GpuResource[] = [
      { id: 'gpu-0', name: 'NVIDIA A100-SXM4-80GB', vendor: 'NVIDIA', totalVramBytes: 80 * 1024 * 1024 * 1024, allocatedVramBytes: 0, temperatureCelsius: 42 },
      { id: 'gpu-1', name: 'NVIDIA A100-SXM4-80GB', vendor: 'NVIDIA', totalVramBytes: 80 * 1024 * 1024 * 1024, allocatedVramBytes: 0, temperatureCelsius: 44 },
    ];
    for (const g of defaultGpus) {
      if (!this._gpus.has(g.id)) this._gpus.set(g.id, g);
    }
    return Array.from(this._gpus.values());
  }

  allocateGpu(taskId: string, requiredVramBytes: number): GpuResource | undefined {
    for (const gpu of this._gpus.values()) {
      const freeVram = gpu.totalVramBytes - gpu.allocatedVramBytes;
      if (freeVram >= requiredVramBytes) {
        gpu.allocatedVramBytes += requiredVramBytes;
        gpu.allocatedToTask = taskId;
        return gpu;
      }
    }
    return undefined;
  }

  releaseGpu(gpuId: string, bytesToRelease: number): void {
    const gpu = this._gpus.get(gpuId);
    if (gpu) {
      gpu.allocatedVramBytes = Math.max(0, gpu.allocatedVramBytes - bytesToRelease);
      if (gpu.allocatedVramBytes === 0) gpu.allocatedToTask = undefined;
    }
  }
}
