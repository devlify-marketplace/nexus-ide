// src/utils/logger.ts
export class Logger {
  static debug(message: string, meta?: any) {
    if (process.env.NODE_ENV === 'development') console.debug(`[VOICE][DEBUG] ${message}`, meta ?? {});
  }
  static info(message: string, meta?: any) {
    console.info(`[VOICE][INFO] ${message}`, meta ?? {});
  }
  static warn(message: string, meta?: any) {
    console.warn(`[VOICE][WARN] ${message}`, meta ?? {});
  }
  static error(message: string, meta?: any) {
    console.error(`[VOICE][ERROR] ${message}`, meta ?? {});
  }
}
