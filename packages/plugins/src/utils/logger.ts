/**
 * @nexus/plugins — Utilities: Logger
 *
 * Lightweight logger scoped to the plugin subsystem.
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export class PluginLogger {
  private readonly _prefix: string;
  private _level: LogLevel;

  constructor(scope: string, level: LogLevel = 'info') {
    this._prefix = `[Plugin:${scope}]`;
    this._level = level;
  }

  setLevel(level: LogLevel): void { this._level = level; }

  debug(msg: string, data?: unknown): void {
    if (this._shouldLog('debug')) console.debug(this._prefix, msg, ...(data !== undefined ? [data] : []));
  }

  info(msg: string, data?: unknown): void {
    if (this._shouldLog('info')) console.info(this._prefix, msg, ...(data !== undefined ? [data] : []));
  }

  warn(msg: string, data?: unknown): void {
    if (this._shouldLog('warn')) console.warn(this._prefix, msg, ...(data !== undefined ? [data] : []));
  }

  error(msg: string, data?: unknown): void {
    if (this._shouldLog('error')) console.error(this._prefix, msg, ...(data !== undefined ? [data] : []));
  }

  private _shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    return levels.indexOf(level) >= levels.indexOf(this._level);
  }

  static create(scope: string, level?: LogLevel): PluginLogger {
    return new PluginLogger(scope, level);
  }
}
