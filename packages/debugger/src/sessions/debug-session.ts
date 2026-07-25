/**
 * @nexus/debugger — Debug Session
 *
 * Wraps a DAP adapter process and handles JSON‑RPC communication.
 */

import { EventEmitter } from 'events';
import { spawn, ChildProcess } from 'child_process';
import { DebugConfiguration, Breakpoint, DebugSessionInfo, Thread, StackFrame, Variable } from '../models/debugger';
import { randomUUID } from 'crypto';

export class DebugSession extends EventEmitter {
  public readonly id: string;
  private readonly _config: DebugConfiguration;
  private readonly _process: ChildProcess;
  private _seq = 1;
  private _pending: Map<number, (res: any) => void> = new Map();

  constructor(config: DebugConfiguration) {
    super();
    this.id = randomUUID();
    this._config = config;
    // For demo purposes we spawn a generic "node" process with the adapter command.
    // The actual adapter executable/path should be provided via config.adapterPath.
    const adapter = config.adapterPath || 'node'; // placeholder
    const args = config.adapterArgs || [];
    this._process = spawn(adapter, args, {
      stdio: ['pipe', 'pipe', 'pipe']
    });

    this._process.stdout?.on('data', (data: Buffer) => this._handleData(data.toString()));
    this._process.stderr?.on('data', (data: Buffer) => this.emit('stderr', data.toString()));
    this._process.on('exit', (code, signal) => this.emit('exit', { code, signal }));
  }

  private _handleData(chunk: string) {
    // DAP messages are "Content-Length" headers followed by JSON.
    // For simplicity in tests we assume each chunk is a complete JSON payload.
    try {
      const msg = JSON.parse(chunk.trim());
      if (msg.type === 'response') {
        const cb = this._pending.get(msg.request_seq);
        if (cb) {
          cb(msg);
          this._pending.delete(msg.request_seq);
        }
      } else {
        this.emit('event', msg);
      }
    } catch {
      // ignore malformed messages in this lightweight implementation
    }
  }

  private _send(message: any): Promise<any> {
    return new Promise((resolve) => {
      const seq = this._seq++;
      const payload = {
        seq,
        type: 'request',
        ...message
      };
      this._pending.set(seq, resolve);
      const json = JSON.stringify(payload);
      const content = `Content-Length: ${Buffer.byteLength(json, 'utf8')}\r\n\r\n${json}`;
      this._process.stdin?.write(content);
    });
  }

  // Public DAP actions -----------------------------------------------------
  public initialize(): Promise<any> {
    return this._send({ command: 'initialize', arguments: { clientID: 'nexus', adapterID: this._config.type } });
  }

  public launch(): Promise<any> {
    return this._send({ command: 'launch', arguments: this._config });
  }

  public attach(): Promise<any> {
    return this._send({ command: 'attach', arguments: this._config });
  }

  public setBreakpoints(source: string, breakpoints: Breakpoint[]): Promise<any> {
    const args = { source: { path: source }, breakpoints: breakpoints.map(b => ({ line: b.line, column: b.column, condition: b.condition, logMessage: b.logMessage })) };
    return this._send({ command: 'setBreakpoints', arguments: args });
  }

  public continue(threadId: number): Promise<any> {
    return this._send({ command: 'continue', arguments: { threadId } });
  }

  public pause(threadId: number): Promise<any> {
    return this._send({ command: 'pause', arguments: { threadId } });
  }

  public next(threadId: number): Promise<any> {
    return this._send({ command: 'next', arguments: { threadId } });
  }

  public stepIn(threadId: number): Promise<any> {
    return this._send({ command: 'stepIn', arguments: { threadId } });
  }

  public stepOut(threadId: number): Promise<any> {
    return this._send({ command: 'stepOut', arguments: { threadId } });
  }

  public disconnect(restart = false): Promise<any> {
    return this._send({ command: 'disconnect', arguments: { restart } });
  }

  public dispose(): void {
    this._process.kill();
    this.removeAllListeners();
  }
}
