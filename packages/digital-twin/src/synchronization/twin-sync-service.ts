/**
 * @nexus/digital-twin — Synchronization Service
 */

export interface TelemetrySyncFrame {
  twinId: string;
  vibrationHz: number;
  temperatureC: number;
  timestamp: number;
}

export class TwinSyncService {
  syncFrame(twinId: string, telemetry: { vibrationHz: number; temperatureC: number }): TelemetrySyncFrame {
    return {
      twinId,
      ...telemetry,
      timestamp: Date.now(),
    };
  }
}
