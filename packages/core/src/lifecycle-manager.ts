/**
 * @nexus/core — Application Lifecycle Manager
 *
 * Coordinates the startup and shutdown phases of Nexus IDE.
 * Provides ordered initialization of all subsystems and ensures
 * graceful teardown in reverse order.
 *
 * Lifecycle phases:
 *   uninitialized → initializing → ready → stopping → stopped
 */

import { TypedEventEmitter } from '@nexus/shared';
import type { IDisposable, LifecycleState } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';

// ─── Types ────────────────────────────────────────────────────────────────────

/** A registered initializer that runs during startup. */
export interface ILifecycleParticipant {
  /** Unique name for debugging (e.g., "WorkspaceService"). */
  name: string;
  /**
   * Priority — lower numbers initialize first, shut down last.
   * Core services should have low priorities (0–100).
   * Feature services: 100–500. Plugins: 500+.
   */
  priority: number;
  initialize(): Promise<void> | void;
  dispose(): Promise<void> | void;
}

type LifecycleEvents = {
  'phase:changed': { from: LifecycleState; to: LifecycleState };
  'participant:initialized': string;
  'participant:disposed': string;
  'startup:complete': void;
  'shutdown:complete': void;
  'error': { participant: string; phase: 'initialize' | 'dispose'; error: Error };
};

// ─── Lifecycle Manager ────────────────────────────────────────────────────────

export class LifecycleManager
  extends TypedEventEmitter<LifecycleEvents>
  implements IDisposable
{
  private readonly _log: ILogger;
  private _state: LifecycleState = 'uninitialized';
  private readonly _participants: ILifecycleParticipant[] = [];

  constructor() {
    super();
    this._log = Logger.create('LifecycleManager');
  }

  public get state(): LifecycleState {
    return this._state;
  }

  /**
   * Registers a lifecycle participant.
   * Must be called before `startup()`.
   */
  public register(participant: ILifecycleParticipant): IDisposable {
    this._participants.push(participant);
    this._log.trace(`Registered lifecycle participant: ${participant.name}`, {
      priority: participant.priority,
    });
    return {
      dispose: () => {
        const idx = this._participants.indexOf(participant);
        if (idx >= 0) {
          this._participants.splice(idx, 1);
        }
      },
    };
  }

  /**
   * Runs all registered participants in ascending priority order.
   * Transitions state: uninitialized → initializing → ready
   */
  public async startup(): Promise<void> {
    if (this._state !== 'uninitialized') {
      throw new Error(`Cannot start from state '${this._state}'. Already started.`);
    }

    this._transition('initializing');
    this._log.info('=== Nexus IDE starting up ===');

    const sorted = [...this._participants].sort((a, b) => a.priority - b.priority);

    for (const participant of sorted) {
      this._log.info(`Initializing: ${participant.name}`);
      try {
        await participant.initialize();
        this._log.info(`✓ ${participant.name} ready`);
        this.emit('participant:initialized', participant.name);
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        this._log.error(`✗ ${participant.name} failed to initialize`, err);
        this.emit('error', { participant: participant.name, phase: 'initialize', error: err });
        this._transition('error');
        throw err;
      }
    }

    this._transition('ready');
    this._log.info('=== Nexus IDE ready ===');
    this.emit('startup:complete');
  }

  /**
   * Shuts down all participants in reverse initialization order.
   * Transitions state: ready → stopping → stopped
   */
  public async shutdown(): Promise<void> {
    if (this._state === 'stopped' || this._state === 'stopping') {
      return;
    }

    this._transition('stopping');
    this._log.info('=== Nexus IDE shutting down ===');

    const sorted = [...this._participants].sort((a, b) => b.priority - a.priority);

    for (const participant of sorted) {
      this._log.info(`Disposing: ${participant.name}`);
      try {
        await participant.dispose();
        this._log.info(`✓ ${participant.name} disposed`);
        this.emit('participant:disposed', participant.name);
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        this._log.error(`✗ ${participant.name} failed to dispose cleanly`, err);
        this.emit('error', { participant: participant.name, phase: 'dispose', error: err });
        // Continue shutting down other participants despite errors
      }
    }

    this._transition('stopped');
    this._log.info('=== Nexus IDE stopped ===');
    this.emit('shutdown:complete');
  }

  private _transition(to: LifecycleState): void {
    const from = this._state;
    this._state = to;
    this._log.debug(`Lifecycle: ${from} → ${to}`);
    this.emit('phase:changed', { from, to });
  }

  public dispose(): void {
    this.removeAllListeners();
  }
}
