/**
 * @nexus/lsp — JSON-RPC Transport Layer
 *
 * Implements a pure-TypeScript JSON-RPC 2.0 framing protocol over
 * Node.js streams (stdin/stdout). Compatible with all LSP servers.
 */

import { EventEmitter } from 'events';
import type { ChildProcess } from 'child_process';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface JsonRpcRequest {
  jsonrpc: '2.0';
  id: number | string;
  method: string;
  params?: unknown;
}

export interface JsonRpcNotification {
  jsonrpc: '2.0';
  method: string;
  params?: unknown;
}

export interface JsonRpcResponse {
  jsonrpc: '2.0';
  id: number | string | null;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

export type JsonRpcMessage = JsonRpcRequest | JsonRpcNotification | JsonRpcResponse;

// ─── Transport ───────────────────────────────────────────────────────────────

/**
 * Low-level JSON-RPC 2.0 transport over a Node.js ChildProcess stdin/stdout.
 * Handles LSP header framing (Content-Length: N\r\n\r\n<JSON>).
 */
export class JsonRpcTransport extends EventEmitter {
  private _buffer = '';
  private _contentLength = -1;
  private _nextId = 1;
  private readonly _pending: Map<number | string, {
    resolve: (v: unknown) => void;
    reject: (e: Error) => void;
    timer: NodeJS.Timeout;
  }> = new Map();

  constructor(private readonly _process: ChildProcess, private readonly _timeoutMs = 5000) {
    super();
    if (!_process.stdout) throw new Error('ChildProcess has no stdout');
    _process.stdout.on('data', (chunk: Buffer | string) => this._onData(chunk));
    _process.stderr?.on('data', (chunk: Buffer | string) =>
      this.emit('error:stderr', chunk.toString()));
    _process.on('exit', (code) => this.emit('exit', code));
  }

  /** Sends a request and returns a promise resolving with the result. */
  public request<T = unknown>(method: string, params?: unknown): Promise<T> {
    const id = this._nextId++;
    const msg: JsonRpcRequest = { jsonrpc: '2.0', id, method, params };
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this._pending.delete(id);
        reject(new Error(`LSP request timed out: ${method}`));
      }, this._timeoutMs);
      this._pending.set(id, { resolve: resolve as (v: unknown) => void, reject, timer });
      this._send(msg);
    });
  }

  /** Sends a one-way notification (no response expected). */
  public notify(method: string, params?: unknown): void {
    const msg: JsonRpcNotification = { jsonrpc: '2.0', method, params };
    this._send(msg);
  }

  /** Disposes the transport and kills the underlying process. */
  public dispose(): void {
    for (const { reject, timer } of this._pending.values()) {
      clearTimeout(timer);
      reject(new Error('Transport disposed'));
    }
    this._pending.clear();
    if (!this._process.killed) this._process.kill();
  }

  // ─── Private ────────────────────────────────────────────────────────────────

  private _send(msg: JsonRpcMessage): void {
    const body = JSON.stringify(msg);
    const header = `Content-Length: ${Buffer.byteLength(body, 'utf8')}\r\n\r\n`;
    this._process.stdin?.write(header + body, 'utf8');
  }

  private _onData(chunk: Buffer | string): void {
    this._buffer += typeof chunk === 'string' ? chunk : chunk.toString('utf8');
    this._parse();
  }

  private _parse(): void {
    while (true) {
      if (this._contentLength === -1) {
        const idx = this._buffer.indexOf('\r\n\r\n');
        if (idx === -1) return;
        const header = this._buffer.slice(0, idx);
        const match = /Content-Length:\s*(\d+)/i.exec(header);
        if (!match) {
          this._buffer = this._buffer.slice(idx + 4);
          continue;
        }
        this._contentLength = parseInt(match[1]!, 10);
        this._buffer = this._buffer.slice(idx + 4);
      }
      if (Buffer.byteLength(this._buffer, 'utf8') < this._contentLength) return;
      // Extract exactly _contentLength bytes
      const raw = Buffer.from(this._buffer, 'utf8').slice(0, this._contentLength).toString('utf8');
      this._buffer = Buffer.from(this._buffer, 'utf8').slice(this._contentLength).toString('utf8');
      this._contentLength = -1;
      this._handleMessage(raw);
    }
  }

  private _handleMessage(raw: string): void {
    let msg: JsonRpcMessage;
    try {
      msg = JSON.parse(raw);
    } catch {
      this.emit('error', new Error(`JSON parse error: ${raw.slice(0, 80)}`));
      return;
    }
    // Response
    if ('id' in msg && ('result' in msg || 'error' in msg)) {
      const resp = msg as JsonRpcResponse;
      const pending = resp.id !== null ? this._pending.get(resp.id) : undefined;
      if (pending) {
        clearTimeout(pending.timer);
        this._pending.delete(resp.id!);
        if (resp.error) {
          pending.reject(new Error(`LSP Error ${resp.error.code}: ${resp.error.message}`));
        } else {
          pending.resolve(resp.result);
        }
      }
      return;
    }
    // Notification or request from server
    if ('method' in msg) {
      this.emit('notification', msg);
    }
  }
}
