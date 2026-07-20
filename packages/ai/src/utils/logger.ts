/**
 * @nexus/ai — Central logger utility
 */
export class Logger {
  static info(message: string, meta?: any) {
    console.info(`[AI][INFO] ${message}`, meta ?? {});
  }
  static warn(message: string, meta?: any) {
    console.warn(`[AI][WARN] ${message}`, meta ?? {});
  }
  static error(message: string, meta?: any) {
    console.error(`[AI][ERROR] ${message}`, meta ?? {});
  }
}
