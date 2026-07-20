"use strict";
/**
 * @nexus/services — Logger
 *
 * Production-grade structured logger for Nexus IDE.
 * Supports multiple log levels, contextual metadata, and pluggable transports.
 *
 * Usage:
 *   const logger = Logger.create('WorkspaceService');
 *   logger.info('Workspace opened', { path: '/home/user/project' });
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.consoleTransport = exports.Logger = void 0;
const shared_1 = require("@nexus/shared");
// ─── Logger Implementation ────────────────────────────────────────────────────
class Logger {
    _namespace;
    static _transports = [];
    static _minSeverity = shared_1.Severity.Debug;
    /** Registers a log transport (e.g., console, file, remote). */
    static addTransport(transport) {
        Logger._transports.push(transport);
        return {
            dispose: () => {
                Logger._transports = Logger._transports.filter((t) => t !== transport);
            },
        };
    }
    /** Sets the minimum severity for logs to be emitted. */
    static setMinSeverity(severity) {
        Logger._minSeverity = severity;
    }
    /** Creates a logger for a specific namespace. */
    static create(namespace) {
        return new Logger(namespace);
    }
    constructor(_namespace) {
        this._namespace = _namespace;
    }
    _emit(severity, message, data, error) {
        if (severity < Logger._minSeverity) {
            return;
        }
        const record = {
            timestamp: Date.now(),
            severity,
            namespace: this._namespace,
            message,
            data,
            error,
        };
        Logger._transports.forEach((transport) => {
            try {
                transport(record);
            }
            catch {
                // Transports must never throw
            }
        });
    }
    trace(message, data) {
        this._emit(shared_1.Severity.Trace, message, data);
    }
    debug(message, data) {
        this._emit(shared_1.Severity.Debug, message, data);
    }
    info(message, data) {
        this._emit(shared_1.Severity.Info, message, data);
    }
    warn(message, data) {
        this._emit(shared_1.Severity.Warning, message, data);
    }
    error(message, error, data) {
        const normalizedError = error instanceof Error ? error : new Error(String(error));
        this._emit(shared_1.Severity.Error, message, data, normalizedError);
    }
    critical(message, error, data) {
        const normalizedError = error instanceof Error ? error : new Error(String(error));
        this._emit(shared_1.Severity.Critical, message, data, normalizedError);
    }
    child(namespace) {
        return new Logger(`${this._namespace}:${namespace}`);
    }
}
exports.Logger = Logger;
// ─── Built-in Console Transport ───────────────────────────────────────────────
const SEVERITY_LABELS = {
    [shared_1.Severity.Trace]: 'TRACE',
    [shared_1.Severity.Debug]: 'DEBUG',
    [shared_1.Severity.Info]: ' INFO',
    [shared_1.Severity.Warning]: ' WARN',
    [shared_1.Severity.Error]: 'ERROR',
    [shared_1.Severity.Critical]: ' CRIT',
};
/**
 * Console transport — colorized, human-readable output for development.
 * Automatically installed when the process is not in production.
 */
const consoleTransport = (record) => {
    const ts = new Date(record.timestamp).toISOString();
    const label = SEVERITY_LABELS[record.severity] ?? '?????';
    const prefix = `[${ts}] [${label}] [${record.namespace}]`;
    const parts = [`${prefix} ${record.message}`];
    if (record.data && Object.keys(record.data).length > 0) {
        parts.push(JSON.stringify(record.data));
    }
    if (record.error) {
        parts.push(record.error.stack ?? record.error.message);
    }
    const output = parts.join(' ');
    if (record.severity >= shared_1.Severity.Error) {
        // eslint-disable-next-line no-console
        console.error(output);
    }
    else if (record.severity === shared_1.Severity.Warning) {
        // eslint-disable-next-line no-console
        console.warn(output);
    }
    else {
        // eslint-disable-next-line no-console
        console.log(output);
    }
};
exports.consoleTransport = consoleTransport;
//# sourceMappingURL=logger.js.map