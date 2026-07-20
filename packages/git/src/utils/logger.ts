/**
 * @nexus/git — Utility Logger
 */

export class Logger {
  static info(message: string, ...meta: any[]) {
    console.info(`[Git][INFO] ${message}`, ...meta);
  }
  static warn(message: string, ...meta: any[]) {
    console.warn(`[Git][WARN] ${message}`, ...meta);
  }
  static error(message: string, ...meta: any[]) {
    console.error(`[Git][ERROR] ${message}`, ...meta);
  }
}
