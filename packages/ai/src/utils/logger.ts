/**
 * @nexus/ai — Central logger utility
 */
export class Logger {
  static debug(message: string, meta?: any) {
    if (process.env.NODE_ENV === 'development') console.debug(`[AI][DEBUG] ${message}`, meta ?? {});
  }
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
