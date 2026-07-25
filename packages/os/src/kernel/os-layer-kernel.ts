/**
 * @nexus/os — Developer Operating Layer Kernel
 */

export interface OsServiceStatus {
  serviceName: string;
  running: boolean;
  cpuPct: number;
  memoryMb: number;
}

export class OsLayerKernel {
  private _services = new Map<string, OsServiceStatus>();

  registerService(serviceName: string): OsServiceStatus {
    const status: OsServiceStatus = {
      serviceName,
      running: true,
      cpuPct: 0.5,
      memoryMb: 64,
    };
    this._services.set(serviceName, status);
    return status;
  }

  getActiveServices(): OsServiceStatus[] {
    return Array.from(this._services.values());
  }
}
