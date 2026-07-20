/**
 * @nexus/shared — Event Emitter
 *
 * A strongly-typed, zero-dependency event emitter implementation.
 * Used as the foundation for all inter-module communication in Nexus IDE.
 *
 * @example
 * const emitter = new TypedEventEmitter<{ open: string; close: void }>();
 * const disposable = emitter.on('open', (path) => console.log('Opened', path));
 * emitter.emit('open', '/home/user/project');
 * disposable.dispose(); // unsubscribe
 */

import type { IDisposable } from './types';

type Listener<T> = T extends void ? () => void : (payload: T) => void;

export class TypedEventEmitter<TEvents extends Record<string, unknown>> {
  private _listeners: Partial<{
    [K in keyof TEvents]: Array<Listener<TEvents[K]>>;
  }> = {};

  /**
   * Subscribe to an event. Returns a disposable that unsubscribes when disposed.
   */
  public on<K extends keyof TEvents>(event: K, listener: Listener<TEvents[K]>): IDisposable {
    if (!this._listeners[event]) {
      this._listeners[event] = [];
    }
    this._listeners[event]!.push(listener);

    return {
      dispose: () => this.off(event, listener),
    };
  }

  /**
   * Subscribe to an event exactly once.
   */
  public once<K extends keyof TEvents>(event: K, listener: Listener<TEvents[K]>): IDisposable {
    const wrapper = ((...args: unknown[]) => {
      disposable.dispose();
      (listener as (...a: unknown[]) => void)(...args);
    }) as Listener<TEvents[K]>;

    const disposable = this.on(event, wrapper);
    return disposable;
  }

  /**
   * Unsubscribe a specific listener from an event.
   */
  public off<K extends keyof TEvents>(event: K, listener: Listener<TEvents[K]>): void {
    if (!this._listeners[event]) {
      return;
    }
    this._listeners[event] = this._listeners[event]!.filter((l) => l !== listener);
  }

  /**
   * Emit an event, invoking all registered listeners synchronously.
   */
  public emit<K extends keyof TEvents>(
    ...args: TEvents[K] extends void ? [event: K] : [event: K, payload: TEvents[K]]
  ): void {
    const [event, payload] = args;
    const listeners = this._listeners[event];
    if (!listeners || listeners.length === 0) {
      return;
    }
    // Copy to prevent mutation during iteration
    [...listeners].forEach((listener) => {
      (listener as (p?: unknown) => void)(payload);
    });
  }

  /**
   * Remove all listeners for a specific event, or all events if none specified.
   */
  public removeAllListeners<K extends keyof TEvents>(event?: K): void {
    if (event !== undefined) {
      delete this._listeners[event];
    } else {
      this._listeners = {};
    }
  }

  /**
   * Returns the number of listeners for a given event.
   */
  public listenerCount<K extends keyof TEvents>(event: K): number {
    return this._listeners[event]?.length ?? 0;
  }
}
