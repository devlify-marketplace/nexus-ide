/**
 * @nexus/terminal — Terminal Session
 *
 * Wraps a node-pty process to provide an interactive pseudo-terminal session.
 */

import { EventEmitter } from 'events';
import * as pty from 'node-pty';
import { ITerminalSessionOptions, ITerminalDimensions } from '../models';

export class TerminalSession extends EventEmitter {
  private readonly _id: string;
  private _ptyProcess: pty.IPty | null = null;
  private _cwd: string;
  private _name: string;
  private _isDisposed = false;

  constructor(id: string, options: ITerminalSessionOptions) {
    super();
    this._id = id;
    this._name = options.name || 'Terminal';
    this._cwd = options.cwd || process.cwd();

    const shell = options.shell || (process.platform === 'win32' ? 'cmd.exe' : 'bash');
    const args = options.args || [];
    
    // Fallback for node-pty types since they can be finicky across OS
    const env = (options.env || process.env) as Record<string, string>;

    try {
      this._ptyProcess = pty.spawn(shell, args, {
        name: 'xterm-256color',
        cols: options.cols || 80,
        rows: options.rows || 30,
        cwd: this._cwd,
        env: env,
        useConpty: true // Use newer Windows ConPTY API if available
      });

      this._ptyProcess.onData((data: string) => {
        this.emit('data', data);
      });

      this._ptyProcess.onExit(({ exitCode, signal }) => {
        this.emit('exit', { exitCode, signal });
        this.dispose();
      });
    } catch (error) {
      this.emit('error', error);
      this._isDisposed = true;
    }
  }

  public get id(): string {
    return this._id;
  }

  public get name(): string {
    return this._name;
  }

  public set name(value: string) {
    this._name = value;
    this.emit('title', value);
  }

  public get cwd(): string {
    return this._cwd;
  }

  public write(data: string): void {
    if (this._isDisposed || !this._ptyProcess) return;
    try {
      this._ptyProcess.write(data);
    } catch (err) {
      this.emit('error', err);
    }
  }

  public resize(dimensions: ITerminalDimensions): void {
    if (this._isDisposed || !this._ptyProcess) return;
    try {
      if (dimensions.cols > 0 && dimensions.rows > 0) {
        this._ptyProcess.resize(dimensions.cols, dimensions.rows);
      }
    } catch (err) {
      // Ignore resize errors which can happen during rapid destruction
    }
  }

  public kill(): void {
    if (this._isDisposed || !this._ptyProcess) return;
    try {
      this._ptyProcess.kill();
    } catch (err) {
      /* ignore */
    }
  }

  public dispose(): void {
    if (this._isDisposed) return;
    this.kill();
    this._isDisposed = true;
    this._ptyProcess = null;
    this.removeAllListeners();
  }
}
