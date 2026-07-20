"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TypedEventEmitter = void 0;
class TypedEventEmitter {
    _listeners = {};
    /**
     * Subscribe to an event. Returns a disposable that unsubscribes when disposed.
     */
    on(event, listener) {
        if (!this._listeners[event]) {
            this._listeners[event] = [];
        }
        this._listeners[event].push(listener);
        return {
            dispose: () => this.off(event, listener),
        };
    }
    /**
     * Subscribe to an event exactly once.
     */
    once(event, listener) {
        const wrapper = ((...args) => {
            disposable.dispose();
            listener(...args);
        });
        const disposable = this.on(event, wrapper);
        return disposable;
    }
    /**
     * Unsubscribe a specific listener from an event.
     */
    off(event, listener) {
        if (!this._listeners[event]) {
            return;
        }
        this._listeners[event] = this._listeners[event].filter((l) => l !== listener);
    }
    /**
     * Emit an event, invoking all registered listeners synchronously.
     */
    emit(...args) {
        const [event, payload] = args;
        const listeners = this._listeners[event];
        if (!listeners || listeners.length === 0) {
            return;
        }
        // Copy to prevent mutation during iteration
        [...listeners].forEach((listener) => {
            listener(payload);
        });
    }
    /**
     * Remove all listeners for a specific event, or all events if none specified.
     */
    removeAllListeners(event) {
        if (event !== undefined) {
            delete this._listeners[event];
        }
        else {
            this._listeners = {};
        }
    }
    /**
     * Returns the number of listeners for a given event.
     */
    listenerCount(event) {
        return this._listeners[event]?.length ?? 0;
    }
}
exports.TypedEventEmitter = TypedEventEmitter;
//# sourceMappingURL=event-emitter.js.map