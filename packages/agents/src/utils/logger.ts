// packages/agents/src/utils/logger.ts
export class Logger {
  static info(msg: string, meta?: unknown)  { console.info(`[AGENTS][INFO]  ${msg}`, meta ?? ''); }
  static warn(msg: string, meta?: unknown)  { console.warn(`[AGENTS][WARN]  ${msg}`, meta ?? ''); }
  static error(msg: string, meta?: unknown) { console.error(`[AGENTS][ERROR] ${msg}`, meta ?? ''); }
  static debug(msg: string, meta?: unknown) { console.debug(`[AGENTS][DEBUG] ${msg}`, meta ?? ''); }
}
