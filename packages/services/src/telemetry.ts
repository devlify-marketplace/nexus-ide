/**
 * @nexus/services — Telemetry Service
 *
 * Lightweight telemetry/analytics service for tracking IDE usage.
 * All tracking is opt-in and privacy-first. No PII is collected.
 * In Phase 1, telemetry is recorded locally only.
 */

import type { IDisposable } from '@nexus/shared';
import { TypedEventEmitter, generateId } from '@nexus/shared';
import type { ILogger } from './logger';
import { Logger } from './logger';

// ─── Types ────────────────────────────────────────────────────────────────────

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

// ─── Telemetry Service ────────────────────────────────────────────────────────

export class TelemetryService extends TypedEventEmitter<TelemetryEvents> implements IDisposable {
  private readonly _log: ILogger;
  private readonly _sessionId: string;
  private _optedIn = false;
  private _transports: TelemetryTransport[] = [];

  constructor() {
    super();
    this._log = Logger.create('TelemetryService');
    this._sessionId = generateId('session');
  }

  /** Enable or disable telemetry collection. */
  public setOptIn(optedIn: boolean): void {
    this._optedIn = optedIn;
    this._log.info(`Telemetry ${optedIn ? 'enabled' : 'disabled'}`);
    this.emit('opt-in:changed', optedIn);
  }

  public get isOptedIn(): boolean {
    return this._optedIn;
  }

  /** Add a telemetry transport (e.g., remote analytics sink). */
  public addTransport(transport: TelemetryTransport): IDisposable {
    this._transports.push(transport);
    return {
      dispose: () => {
        this._transports = this._transports.filter((t) => t !== transport);
      },
    };
  }

  /** Record a telemetry event. No-op if user has not opted in. */
  public record(
    name: string,
    properties?: Record<string, string | number | boolean>
  ): void {
    if (!this._optedIn) {
      return;
    }

    const event: ITelemetryEvent = {
      id: generateId('evt'),
      name,
      properties,
      timestamp: Date.now(),
      sessionId: this._sessionId,
    };

    this._log.trace('Telemetry event recorded', { name });
    this.emit('event:recorded', event);

    this._transports.forEach((transport) => {
      void Promise.resolve(transport(event)).catch((err: unknown) => {
        this._log.warn('Telemetry transport failed', { error: String(err) });
      });
    });
  }

  public dispose(): void {
    this._transports = [];
    this.removeAllListeners();
  }
}
