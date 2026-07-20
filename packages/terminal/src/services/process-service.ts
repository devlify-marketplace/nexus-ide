/**
 * @nexus/terminal — Process Service
 *
 * Manages standard background child processes with resource monitoring and log capture.
 */

import { EventEmitter } from 'events';
import { spawn, ChildProcess } from 'child_process';
import { randomUUID } from 'crypto';
import { IProcessOptions, IProcessResult } from '../models';

export interface IManagedProcess {
  id: string;
  command: string;
  args: string[];
  pid: number | undefined;
  startTime: number;
  status: 'running' | 'stopped' | 'error';
  kill: () => void;
}

export class ProcessService extends EventEmitter {
  private readonly _processes: Map<string, { process: ChildProcess, meta: IManagedProcess }> = new Map();

  /**
   * Spawn a new background process.
   */
  public start(command: string, options: IProcessOptions = {}): string {
    const id = randomUUID();
    const args = options.args || [];
    const cwd = options.cwd || process.cwd();
    const shell = options.shell === undefined ? process.platform === 'win32' : options.shell;

    try {
      const child = spawn(command, args, {
        cwd,
        env: options.env as NodeJS.ProcessEnv || process.env,
        shell,
        detached: false,
      });

      const meta: IManagedProcess = {
        id,
        command,
        args,
        pid: child.pid,
        startTime: Date.now(),
        status: 'running',
        kill: () => this.kill(id),
      };

      this._processes.set(id, { process: child, meta });

      child.stdout?.on('data', (data: Buffer) => {
        this.emit('process:stdout', id, data.toString());
      });

      child.stderr?.on('data', (data: Buffer) => {
        this.emit('process:stderr', id, data.toString());
      });

      child.on('error', (err) => {
        meta.status = 'error';
        this.emit('process:error', id, err);
      });

      child.on('exit', (code, signal) => {
        meta.status = 'stopped';
        const result: IProcessResult = { pid: child.pid || 0, exitCode: code, signal };
        this.emit('process:exit', id, result);
        this._processes.delete(id);
      });

      this.emit('process:started', id, meta);
      return id;
    } catch (err) {
      this.emit('process:error', id, err);
      throw err;
    }
  }

  /**
   * Get metadata for an active process.
   */
  public getProcess(id: string): IManagedProcess | undefined {
    return this._processes.get(id)?.meta;
  }

  /**
   * Get all active processes.
   */
  public getAllProcesses(): IManagedProcess[] {
    return Array.from(this._processes.values()).map(p => p.meta);
  }

  /**
   * Terminate a running process.
   */
  public kill(id: string, force = false): void {
    const p = this._processes.get(id);
    if (p && p.process) {
      try {
        p.process.kill(force ? 'SIGKILL' : 'SIGTERM');
      } catch {
        /* ignore */
      }
    }
  }

  /**
   * Clean up all processes (for shutdown).
   */
  public dispose(): void {
    for (const id of this._processes.keys()) {
      this.kill(id, true);
    }
    this._processes.clear();
    this.removeAllListeners();
  }
}
