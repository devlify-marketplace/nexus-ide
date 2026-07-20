/**
 * @nexus/services — Telemetry Service
 *
 * Lightweight telemetry/analytics service for tracking IDE usage.
 * All tracking is opt-in and privacy-first. No PII is collected.
 * In Phase 1, telemetry is recorded locally only.
 */
import type { IDisposable } from '@nexus/shared';
import { TypedEventEmitter } from '@nexus/shared';
export interface ITelemetryEvent {
    id: string;
    name: string;
    properties?: Record<string, string | number | boolean>;
    timestamp: number;
    sessionId: string;
}
export type TelemetryTransport = (event: ITelemetryEvent) => Promise<void> | void;
type TelemetryEvents = {
    'event:recorded': ITelemetryEvent;
    'opt-in:changed': boolean;
};
export declare class TelemetryService extends TypedEventEmitter<TelemetryEvents> implements IDisposable {
    private readonly _log;
    private readonly _sessionId;
    private _optedIn;
    private _transports;
    constructor();
    /** Enable or disable telemetry collection. */
    setOptIn(optedIn: boolean): void;
    get isOptedIn(): boolean;
    /** Add a telemetry transport (e.g., remote analytics sink). */
    addTransport(transport: TelemetryTransport): IDisposable;
    /** Record a telemetry event. No-op if user has not opted in. */
    record(name: string, properties?: Record<string, string | number | boolean>): void;
    dispose(): void;
}
export {};
//# sourceMappingURL=telemetry.d.ts.map