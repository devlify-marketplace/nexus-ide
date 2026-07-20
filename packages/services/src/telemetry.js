"use strict";
/**
 * @nexus/services — Telemetry Service
 *
 * Lightweight telemetry/analytics service for tracking IDE usage.
 * All tracking is opt-in and privacy-first. No PII is collected.
 * In Phase 1, telemetry is recorded locally only.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelemetryService = void 0;
const shared_1 = require("@nexus/shared");
const logger_1 = require("./logger");
// ─── Telemetry Service ────────────────────────────────────────────────────────
class TelemetryService extends shared_1.TypedEventEmitter {
    _log;
    _sessionId;
    _optedIn = false;
    _transports = [];
    constructor() {
        super();
        this._log = logger_1.Logger.create('TelemetryService');
        this._sessionId = (0, shared_1.generateId)('session');
    }
    /** Enable or disable telemetry collection. */
    setOptIn(optedIn) {
        this._optedIn = optedIn;
        this._log.info(`Telemetry ${optedIn ? 'enabled' : 'disabled'}`);
        this.emit('opt-in:changed', optedIn);
    }
    get isOptedIn() {
        return this._optedIn;
    }
    /** Add a telemetry transport (e.g., remote analytics sink). */
    addTransport(transport) {
        this._transports.push(transport);
        return {
            dispose: () => {
                this._transports = this._transports.filter((t) => t !== transport);
            },
        };
    }
    /** Record a telemetry event. No-op if user has not opted in. */
    record(name, properties) {
        if (!this._optedIn) {
            return;
        }
        const event = {
            id: (0, shared_1.generateId)('evt'),
            name,
            properties,
            timestamp: Date.now(),
            sessionId: this._sessionId,
        };
        this._log.trace('Telemetry event recorded', { name });
        this.emit('event:recorded', event);
        this._transports.forEach((transport) => {
            void Promise.resolve(transport(event)).catch((err) => {
                this._log.warn('Telemetry transport failed', { error: String(err) });
            });
        });
    }
    dispose() {
        this._transports = [];
        this.removeAllListeners();
    }
}
exports.TelemetryService = TelemetryService;
//# sourceMappingURL=telemetry.js.map