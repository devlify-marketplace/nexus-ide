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
import { Severity } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';
export interface ILogRecord {
    timestamp: number;
    severity: Severity;
    namespace: string;
    message: string;
    data?: Record<string, unknown>;
    error?: Error;
}
export type LogTransport = (record: ILogRecord) => void;
export interface ILogger {
    trace(message: string, data?: Record<string, unknown>): void;
    debug(message: string, data?: Record<string, unknown>): void;
    info(message: string, data?: Record<string, unknown>): void;
    warn(message: string, data?: Record<string, unknown>): void;
    error(message: string, error?: Error | unknown, data?: Record<string, unknown>): void;
    critical(message: string, error?: Error | unknown, data?: Record<string, unknown>): void;
    child(namespace: string): ILogger;
}
export declare class Logger implements ILogger {
    private readonly _namespace;
    private static _transports;
    private static _minSeverity;
    /** Registers a log transport (e.g., console, file, remote). */
    static addTransport(transport: LogTransport): IDisposable;
    /** Sets the minimum severity for logs to be emitted. */
    static setMinSeverity(severity: Severity): void;
    /** Creates a logger for a specific namespace. */
    static create(namespace: string): ILogger;
    private constructor();
    private _emit;
    trace(message: string, data?: Record<string, unknown>): void;
    debug(message: string, data?: Record<string, unknown>): void;
    info(message: string, data?: Record<string, unknown>): void;
    warn(message: string, data?: Record<string, unknown>): void;
    error(message: string, error?: Error | unknown, data?: Record<string, unknown>): void;
    critical(message: string, error?: Error | unknown, data?: Record<string, unknown>): void;
    child(namespace: string): ILogger;
}
/**
 * Console transport — colorized, human-readable output for development.
 * Automatically installed when the process is not in production.
 */
export declare const consoleTransport: LogTransport;
//# sourceMappingURL=logger.d.ts.map