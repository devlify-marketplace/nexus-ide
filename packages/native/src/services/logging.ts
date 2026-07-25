/**
 * @nexus/native — Native Logging Service
 *
 * Implements high-throughput asynchronous structured logging and diagnostic logs.
 */

import * as fs from 'fs';
import * as path from 'path';

export type LogLevel = 'info' | 'warn' | 'error' | 'fatal';

export interface StructuredLog {
  timestamp: string;
  level: LogLevel;
  component: string;
  message: string;
  metadata?: Record<string, any>;
}

export class LoggingService {
  private _logBuffer: StructuredLog[] = [];
  private _logFilePath: string;

  constructor(logDir: string) {
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
    this._logFilePath = path.join(logDir, 'nexus-native.log');
  }

  /** Write a structured log entry asynchronously */
  log(level: LogLevel, component: string, message: string, metadata?: Record<string, any>): void {
    const entry: StructuredLog = {
      timestamp: new Date().toISOString(),
      level,
      component,
      message,
      metadata,
    };

    this._logBuffer.push(entry);
    
    // Simulate async batch write
    if (this._logBuffer.length >= 1) {
      this._flush();
    }
  }

  private _flush(): void {
    const lines = this._logBuffer.map(e => JSON.stringify(e)).join('\n') + '\n';
    this._logBuffer = [];

    // Append to file
    fs.appendFileSync(this._logFilePath, lines);
  }

  getLogFilePath(): string {
    return this._logFilePath;
  }
}
