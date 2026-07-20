"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.IPCBridge = void 0;
const logger_1 = require("./logger");
// ─── IPC Bridge ───────────────────────────────────────────────────────────────
/**
 * IPCBridge — wraps the platform adapter with type safety and logging.
 */
class IPCBridge {
    _adapter;
    _log;
    constructor(_adapter, namespace = 'IPCBridge') {
        this._adapter = _adapter;
        this._log = logger_1.Logger.create(namespace);
    }
    /**
     * Sends a one-way fire-and-forget message on a channel.
     */
    send(channel, payload) {
        this._log.debug(`send → ${channel}`, { channel });
        this._adapter.send(channel, payload);
    }
    /**
     * Invokes a channel and waits for a response (request/response pattern).
     */
    async invoke(channel, payload) {
        this._log.debug(`invoke → ${channel}`, { channel });
        try {
            const result = await this._adapter.invoke(channel, payload);
            this._log.debug(`response ← ${channel}`, { channel });
            return result;
        }
        catch (error) {
            this._log.error(`invoke failed on channel ${channel}`, error);
            throw error;
        }
    }
    /**
     * Listens for messages on a channel.
     */
    on(channel, handler) {
        this._log.debug(`listen ⊙ ${channel}`, { channel });
        return this._adapter.on(channel, (payload) => handler(payload));
    }
}
exports.IPCBridge = IPCBridge;
//# sourceMappingURL=ipc-bridge.js.map