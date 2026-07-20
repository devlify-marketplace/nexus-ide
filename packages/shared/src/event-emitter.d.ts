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
export declare class TypedEventEmitter<TEvents extends Record<string, unknown>> {
    private _listeners;
    /**
     * Subscribe to an event. Returns a disposable that unsubscribes when disposed.
     */
    on<K extends keyof TEvents>(event: K, listener: Listener<TEvents[K]>): IDisposable;
    /**
     * Subscribe to an event exactly once.
     */
    once<K extends keyof TEvents>(event: K, listener: Listener<TEvents[K]>): IDisposable;
    /**
     * Unsubscribe a specific listener from an event.
     */
    off<K extends keyof TEvents>(event: K, listener: Listener<TEvents[K]>): void;
    /**
     * Emit an event, invoking all registered listeners synchronously.
     */
    emit<K extends keyof TEvents>(...args: TEvents[K] extends void ? [event: K] : [event: K, payload: TEvents[K]]): void;
    /**
     * Remove all listeners for a specific event, or all events if none specified.
     */
    removeAllListeners<K extends keyof TEvents>(event?: K): void;
    /**
     * Returns the number of listeners for a given event.
     */
    listenerCount<K extends keyof TEvents>(event: K): number;
}
export {};
//# sourceMappingURL=event-emitter.d.ts.map