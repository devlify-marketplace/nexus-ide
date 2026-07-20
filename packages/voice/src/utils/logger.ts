// src/utils/logger.ts
export class Logger {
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
