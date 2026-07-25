/**
 * @nexus/debugger — PythonAdapter
 * Spawns the debugpy DAP adapter for Python programs.
 * Produces a DebugConfiguration ready for DebugService.start().
 */

import { DebugConfiguration } from '../models/debugger';
import { execSync } from 'child_process';

export interface PythonLaunchOptions {
  program: string;
  args?: string[];
  cwd?: string;
  env?: Record<string, string>;
  pythonPath?: string;
  stopOnEntry?: boolean;
  /** Port debugpy listens on (default: 5678) */
  debugPort?: number;
  justMyCode?: boolean;
}

export interface PythonAttachOptions {
  host?: string;
  port?: number;
}

export class PythonAdapter {
  /** Resolve the Python executable to use. */
  static resolvePython(hint?: string): string {
    if (hint) return hint;
    // Check common virtual-env paths first
    const candidates = ['python3', 'python', 'python3.11', 'python3.10'];
    for (const c of candidates) {
      try {
        execSync(`which ${c}`, { stdio: 'ignore' });
        return c;
      } catch {
        // not on PATH
      }
    }
    return 'python3';
  }

  /**
   * Build a "launch" DebugConfiguration that runs a Python script under debugpy.
   * debugpy must be installed in the target Python environment:
   *   pip install debugpy
   */
  static launch(opts: PythonLaunchOptions): DebugConfiguration {
    const python = PythonAdapter.resolvePython(opts.pythonPath);
    const port = opts.debugPort ?? 5678;
    return {
      name: `Python: ${opts.program}`,
      type: 'python',
      request: 'launch',
      program: opts.program,
      args: opts.args ?? [],
      cwd: opts.cwd ?? process.cwd(),
      env: { ...opts.env },
      stopOnEntry: opts.stopOnEntry ?? false,
      justMyCode: opts.justMyCode ?? true,
      // Adapter: spawn debugpy as a module, it listens for DAP on `port`
      adapterPath: python,
      adapterArgs: [
        '-m', 'debugpy',
        '--listen', `127.0.0.1:${port}`,
        '--wait-for-client',
        ...(opts.stopOnEntry ? ['--configure-stopOnEntry', 'true'] : []),
        opts.program,
        ...(opts.args ?? []),
      ],
      port,
      host: '127.0.0.1',
    };
  }

  /**
   * Build an "attach" DebugConfiguration to connect to a running debugpy server.
   */
  static attach(opts: PythonAttachOptions = {}): DebugConfiguration {
    const python = PythonAdapter.resolvePython();
    return {
      name: 'Python: Attach',
      type: 'python',
      request: 'attach',
      host: opts.host ?? '127.0.0.1',
      port: opts.port ?? 5678,
      adapterPath: python,
      adapterArgs: ['-m', 'debugpy', '--connect', `${opts.host ?? '127.0.0.1'}:${opts.port ?? 5678}`],
      justMyCode: true,
    };
  }
}
