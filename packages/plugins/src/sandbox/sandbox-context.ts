/**
 * @nexus/plugins — Sandbox Context
 *
 * Phase 12 sandbox shim: provides a constrained execution environment.
 * Phase 13: Full worker_threads / vm2 / WASM isolation.
 */

import * as vm from 'vm';

export interface ISandboxOptions {
  /** Maximum execution time in ms before the sandbox is killed. */
  timeoutMs?: number;
  /** Whether to allow access to process.env */
  allowProcessEnv?: boolean;
  /** Additional globals to expose inside the sandbox. */
  extraGlobals?: Record<string, unknown>;
}

export interface ISandboxResult<T> {
  result?: T;
  error?: Error;
  duration: number;
  timedOut: boolean;
}

/**
 * Runs a function in a constrained V8 context with limited global access.
 * This prevents plugins from accessing arbitrary Node.js globals.
 */
export class SandboxContext {
  private readonly _options: Required<ISandboxOptions>;

  constructor(options: ISandboxOptions = {}) {
    this._options = {
      timeoutMs: options.timeoutMs ?? 5000,
      allowProcessEnv: options.allowProcessEnv ?? false,
      extraGlobals: options.extraGlobals ?? {},
    };
  }

  /**
   * Execute a JavaScript expression string inside the sandbox.
   * Returns a structured result with timing information.
   */
  run<T = unknown>(code: string, context: Record<string, unknown> = {}): ISandboxResult<T> {
    const start = Date.now();
    const sandbox = this._buildSandbox(context);

    try {
      const script = new vm.Script(code, { filename: 'plugin-sandbox.js' });
      const result = script.runInNewContext(sandbox, { timeout: this._options.timeoutMs }) as T;
      return { result, duration: Date.now() - start, timedOut: false };
    } catch (err) {
      const timedOut = err instanceof Error && err.message.includes('timed out');
      return {
        error: err instanceof Error ? err : new Error(String(err)),
        duration: Date.now() - start,
        timedOut,
      };
    }
  }

  private _buildSandbox(context: Record<string, unknown>): Record<string, unknown> {
    // Minimal safe globals only
    const base: Record<string, unknown> = {
      console: {
        log: (...args: unknown[]) => console.log('[Plugin]', ...args),
        error: (...args: unknown[]) => console.error('[Plugin]', ...args),
        warn: (...args: unknown[]) => console.warn('[Plugin]', ...args),
        info: (...args: unknown[]) => console.info('[Plugin]', ...args),
      },
      Math,
      Date,
      JSON,
      parseInt,
      parseFloat,
      isNaN,
      isFinite,
      encodeURIComponent,
      decodeURIComponent,
      setTimeout: undefined, // blocked
      setInterval: undefined, // blocked
      clearTimeout: undefined,
      clearInterval: undefined,
      process: this._options.allowProcessEnv ? { env: { ...process.env } } : undefined,
      ...this._options.extraGlobals,
      ...context,
    };
    return base;
  }
}
