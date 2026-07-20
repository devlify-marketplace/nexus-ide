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

// ─── Types ────────────────────────────────────────────────────────────────────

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

// ─── Logger Implementation ────────────────────────────────────────────────────

export class Logger implements ILogger {
  private static _transports: LogTransport[] = [];
  private static _minSeverity: Severity = Severity.Debug;

  /** Registers a log transport (e.g., console, file, remote). */
  public static addTransport(transport: LogTransport): IDisposable {
    Logger._transports.push(transport);
    return {
      dispose: () => {
        Logger._transports = Logger._transports.filter((t) => t !== transport);
      },
    };
  }

  /** Sets the minimum severity for logs to be emitted. */
  public static setMinSeverity(severity: Severity): void {
    Logger._minSeverity = severity;
  }

  /** Creates a logger for a specific namespace. */
  public static create(namespace: string): ILogger {
    return new Logger(namespace);
  }

  private constructor(private readonly _namespace: string) {}

  private _emit(
    severity: Severity,
    message: string,
    data?: Record<string, unknown>,
    error?: Error
  ): void {
    if (severity < Logger._minSeverity) {
      return;
    }

    const record: ILogRecord = {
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
      } catch {
        // Transports must never throw
      }
    });
  }

  public trace(message: string, data?: Record<string, unknown>): void {
    this._emit(Severity.Trace, message, data);
  }

  public debug(message: string, data?: Record<string, unknown>): void {
    this._emit(Severity.Debug, message, data);
  }

  public info(message: string, data?: Record<string, unknown>): void {
    this._emit(Severity.Info, message, data);
  }

  public warn(message: string, data?: Record<string, unknown>): void {
    this._emit(Severity.Warning, message, data);
  }

  public error(message: string, error?: Error | unknown, data?: Record<string, unknown>): void {
    const normalizedError = error instanceof Error ? error : new Error(String(error));
    this._emit(Severity.Error, message, data, normalizedError);
  }

  public critical(message: string, error?: Error | unknown, data?: Record<string, unknown>): void {
    const normalizedError = error instanceof Error ? error : new Error(String(error));
    this._emit(Severity.Critical, message, data, normalizedError);
  }

  public child(namespace: string): ILogger {
    return new Logger(`${this._namespace}:${namespace}`);
  }
}

// ─── Built-in Console Transport ───────────────────────────────────────────────

const SEVERITY_LABELS: Record<Severity, string> = {
  [Severity.Trace]: 'TRACE',
  [Severity.Debug]: 'DEBUG',
  [Severity.Info]: ' INFO',
  [Severity.Warning]: ' WARN',
  [Severity.Error]: 'ERROR',
  [Severity.Critical]: ' CRIT',
};

/**
 * Console transport — colorized, human-readable output for development.
 * Automatically installed when the process is not in production.
 */
export const consoleTransport: LogTransport = (record) => {
  const ts = new Date(record.timestamp).toISOString();
  const label = SEVERITY_LABELS[record.severity] ?? '?????';
  const prefix = `[${ts}] [${label}] [${record.namespace}]`;

  const parts: string[] = [`${prefix} ${record.message}`];

  if (record.data && Object.keys(record.data).length > 0) {
    parts.push(JSON.stringify(record.data));
  }
  if (record.error) {
    parts.push(record.error.stack ?? record.error.message);
  }

  const output = parts.join(' ');

  if (record.severity >= Severity.Error) {
    // eslint-disable-next-line no-console
    console.error(output);
  } else if (record.severity === Severity.Warning) {
    // eslint-disable-next-line no-console
    console.warn(output);
  } else {
    // eslint-disable-next-line no-console
    console.log(output);
  }
};
