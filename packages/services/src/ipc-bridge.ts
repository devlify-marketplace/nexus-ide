/**
 * @nexus/services — IPC Bridge
 *
 * An abstraction layer over Electron's IPC system.
 * Provides a type-safe, promise-based communication bridge between
 * the main and renderer processes.
 *
 * The bridge uses a channel registry pattern so both ends of the IPC
 * share the same type contracts.
 */

import type { IDisposable } from '@nexus/shared';
import type { ILogger } from './logger';
import { Logger } from './logger';

// ─── Types ────────────────────────────────────────────────────────────────────

/** Payload type for IPC messages. */
export type IPCPayload = Record<string, unknown> | string | number | boolean | null | undefined;

/** A handler registered to respond to an IPC channel. */
export type IPCHandler<TRequest extends IPCPayload, TResponse extends IPCPayload> = (
  request: TRequest
) => Promise<TResponse> | TResponse;

/** An IPC message with metadata. */
export interface IPCMessage<T extends IPCPayload = IPCPayload> {
  id: string;
  channel: string;
  payload: T;
  timestamp: number;
}

/** The platform-specific IPC adapter (Electron, mock, etc.). */
export interface IIPCAdapter {
  send(channel: string, payload: IPCPayload): void;
  invoke(channel: string, payload: IPCPayload): Promise<IPCPayload>;
  on(channel: string, handler: (payload: IPCPayload) => void): IDisposable;
}

// ─── IPC Bridge ───────────────────────────────────────────────────────────────

/**
 * IPCBridge — wraps the platform adapter with type safety and logging.
 */
export class IPCBridge {
  private readonly _log: ILogger;

  constructor(
    private readonly _adapter: IIPCAdapter,
    namespace = 'IPCBridge'
  ) {
    this._log = Logger.create(namespace);
  }

  /**
   * Sends a one-way fire-and-forget message on a channel.
   */
  public send<T extends IPCPayload>(channel: string, payload: T): void {
    this._log.debug(`send → ${channel}`, { channel });
    this._adapter.send(channel, payload);
  }

  /**
   * Invokes a channel and waits for a response (request/response pattern).
   */
  public async invoke<TReq extends IPCPayload, TRes extends IPCPayload>(
    channel: string,
    payload: TReq
  ): Promise<TRes> {
    this._log.debug(`invoke → ${channel}`, { channel });
    try {
      const result = await this._adapter.invoke(channel, payload);
      this._log.debug(`response ← ${channel}`, { channel });
      return result as TRes;
    } catch (error) {
      this._log.error(`invoke failed on channel ${channel}`, error);
      throw error;
    }
  }

  /**
   * Listens for messages on a channel.
   */
  public on<T extends IPCPayload>(channel: string, handler: (payload: T) => void): IDisposable {
    this._log.debug(`listen ⊙ ${channel}`, { channel });
    return this._adapter.on(channel, (payload) => handler(payload as T));
  }
}
