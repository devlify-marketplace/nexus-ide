/**
 * @nexus/plugins — Plugin Communication
 *
 * Plugin-to-plugin typed event bus and request/reply message broker.
 * Plugins must hold the `plugins.communicate` permission.
 */

import { EventEmitter } from 'events';

// ─── Typed Event Bus ──────────────────────────────────────────────────────────

export type PluginEventHandler<T = unknown> = (payload: T, sourcePluginId: string) => void;

export interface IPluginEventBus {
  /** Subscribe to an event channel. Returns a dispose function. */
  on<T>(channel: string, handler: PluginEventHandler<T>): () => void;
  /** Publish an event to all subscribers of a channel. */
  emit<T>(channel: string, payload: T, sourcePluginId: string): void;
  /** Remove all handlers for a given plugin. */
  removePlugin(pluginId: string): void;
}

interface BusEntry {
  pluginId: string;
  handler: PluginEventHandler;
}

export class PluginEventBus implements IPluginEventBus {
  private readonly _emitter = new EventEmitter();
  private readonly _handlers: Map<string, BusEntry[]> = new Map();

  constructor() {
    this._emitter.setMaxListeners(256);
  }

  on<T>(channel: string, handler: PluginEventHandler<T>, pluginId = '__system__'): () => void {
    const entry: BusEntry = { pluginId, handler: handler as PluginEventHandler };
    const list = this._handlers.get(channel) ?? [];
    list.push(entry);
    this._handlers.set(channel, list);
    this._emitter.on(channel, handler as (payload: T, src: string) => void);
    return () => {
      this._emitter.off(channel, handler as (payload: T, src: string) => void);
      this._handlers.set(channel, (this._handlers.get(channel) ?? []).filter(e => e !== entry));
    };
  }

  emit<T>(channel: string, payload: T, sourcePluginId: string): void {
    this._emitter.emit(channel, payload, sourcePluginId);
  }

  removePlugin(pluginId: string): void {
    for (const [channel, entries] of this._handlers) {
      const toRemove = entries.filter(e => e.pluginId === pluginId);
      for (const entry of toRemove) {
        this._emitter.off(channel, entry.handler);
      }
      this._handlers.set(channel, entries.filter(e => e.pluginId !== pluginId));
    }
  }
}

// ─── Request/Reply Message Broker ─────────────────────────────────────────────

export interface IMessageBroker {
  /** Register a handler that processes requests and returns a response. */
  handle<TReq, TRes>(channel: string, handler: (req: TReq, from: string) => TRes | Promise<TRes>): () => void;
  /** Send a request and await the response. */
  request<TReq, TRes>(channel: string, req: TReq, from: string, timeoutMs?: number): Promise<TRes>;
}

type AnyHandler = (req: unknown, from: string) => unknown | Promise<unknown>;

export class MessageBroker implements IMessageBroker {
  private readonly _handlers: Map<string, AnyHandler> = new Map();

  handle<TReq, TRes>(channel: string, handler: (req: TReq, from: string) => TRes | Promise<TRes>): () => void {
    if (this._handlers.has(channel)) {
      throw new Error(`Handler already registered for channel '${channel}'`);
    }
    this._handlers.set(channel, handler as AnyHandler);
    return () => { this._handlers.delete(channel); };
  }

  async request<TReq, TRes>(channel: string, req: TReq, from: string, timeoutMs = 5000): Promise<TRes> {
    const handler = this._handlers.get(channel);
    if (!handler) {
      throw new Error(`No handler registered for channel '${channel}'`);
    }
    const resultPromise = Promise.resolve(handler(req, from)) as Promise<TRes>;
    const timeout = new Promise<never>((_, rej) =>
      setTimeout(() => rej(new Error(`Request to '${channel}' timed out after ${timeoutMs}ms`)), timeoutMs),
    );
    return Promise.race([resultPromise, timeout]);
  }
}
