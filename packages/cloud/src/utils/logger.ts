/**
 * @nexus/cloud — Cloud Logging Utility
 */

export class CloudLogger {
  constructor(private context: string) {}

  info(message: string, ...args: any[]): void {
    console.log(`[Cloud][INFO][${this.context}] ${message}`, ...args);
  }

  warn(message: string, ...args: any[]): void {
    console.warn(`[Cloud][WARN][${this.context}] ${message}`, ...args);
  }

  error(message: string, error?: any, ...args: any[]): void {
    console.error(`[Cloud][ERROR][${this.context}] ${message}`, error, ...args);
  }

  debug(message: string, ...args: any[]): void {
    if (process.env.DEBUG || process.env.NODE_ENV === 'development') {
      console.debug(`[Cloud][DEBUG][${this.context}] ${message}`, ...args);
    }
  }
}
