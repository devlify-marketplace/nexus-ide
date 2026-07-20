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
/** Payload type for IPC messages. */
export type IPCPayload = Record<string, unknown> | string | number | boolean | null | undefined;
/** A handler registered to respond to an IPC channel. */
export type IPCHandler<TRequest extends IPCPayload, TResponse extends IPCPayload> = (request: TRequest) => Promise<TResponse> | TResponse;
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
/**
 * IPCBridge — wraps the platform adapter with type safety and logging.
 */
export declare class IPCBridge {
    private readonly _adapter;
    private readonly _log;
    constructor(_adapter: IIPCAdapter, namespace?: string);
    /**
     * Sends a one-way fire-and-forget message on a channel.
     */
    send<T extends IPCPayload>(channel: string, payload: T): void;
    /**
     * Invokes a channel and waits for a response (request/response pattern).
     */
    invoke<TReq extends IPCPayload, TRes extends IPCPayload>(channel: string, payload: TReq): Promise<TRes>;
    /**
     * Listens for messages on a channel.
     */
    on<T extends IPCPayload>(channel: string, handler: (payload: T) => void): IDisposable;
}
//# sourceMappingURL=ipc-bridge.d.ts.map