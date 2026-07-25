/**
 * @nexus/iot — Telemetry Collector
 */

export interface TelemetryPacket {
  deviceId: string;
  metrics: Record<string, number>;
  timestamp: number;
}

export class TelemetryCollector {
  private _packets: TelemetryPacket[] = [];

  ingest(deviceId: string, metrics: Record<string, number>): void {
    this._packets.push({ deviceId, metrics, timestamp: Date.now() });
  }

  getLatestTelemetry(deviceId: string): TelemetryPacket | undefined {
    return this._packets.filter(p => p.deviceId === deviceId).pop();
  }
}
