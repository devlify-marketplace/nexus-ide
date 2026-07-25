/**
 * @nexus/terminal — XtermAdapter
 * Bridges a TerminalSession (node-pty backend) with an xterm.js Terminal
 * instance running in the Electron/browser renderer.
 *
 * Usage pattern:
 *   const adapter = new XtermAdapter(terminalSession, xtermTerminal);
 *   adapter.connect();
 *   // ...later
 *   adapter.dispose();
 */

import { EventEmitter } from 'events';

/**
 * Minimal interface that mirrors the xterm.js `Terminal` public API
 * so this module can compile without a direct `xterm` dependency in the
 * backend package (the real Terminal is injected at runtime from the renderer).
 */
export interface IXtermTerminal {
  write(data: string | Uint8Array): void;
  resize(columns: number, rows: number): void;
  onData(handler: (data: string) => void): { dispose(): void };
  onResize(handler: (size: { cols: number; rows: number }) => void): { dispose(): void };
  dispose(): void;
}

/**
 * Minimal interface matching the TerminalSession exposed by
 * packages/terminal/src/sessions/terminal-session.ts
 */
export interface ITerminalSession extends EventEmitter {
  readonly id: string;
  write(data: string): void;
  resize(cols: number, rows: number): void;
  kill(): void;
}

export interface XtermAdapterOptions {
  /** Debounce resize events in ms (default: 0 = no debounce) */
  resizeDebounceMs?: number;
}

/**
 * XtermAdapter — connects a TerminalSession PTY to an xterm.js Terminal.
 * Data flow:
 *   PTY output  → xterm.js Terminal.write()
 *   xterm.js user input → PTY session.write()
 *   xterm.js resize     → PTY session.resize()
 */
export class XtermAdapter {
  private readonly _session: ITerminalSession;
  private readonly _terminal: IXtermTerminal;
  private readonly _opts: Required<XtermAdapterOptions>;
  private _disposables: Array<{ dispose(): void }> = [];
  private _resizeTimer: ReturnType<typeof setTimeout> | null = null;
  private _connected = false;

  constructor(
    session: ITerminalSession,
    terminal: IXtermTerminal,
    opts: XtermAdapterOptions = {}
  ) {
    this._session = session;
    this._terminal = terminal;
    this._opts = { resizeDebounceMs: opts.resizeDebounceMs ?? 0 };
  }

  /** Wire up the bidirectional event bridge. */
  connect(): void {
    if (this._connected) return;
    this._connected = true;

    // PTY → xterm.js: forward raw bytes/strings from the shell to the renderer
    const ptyDataHandler = (data: string) => {
      this._terminal.write(data);
    };
    this._session.on('data', ptyDataHandler);

    // xterm.js → PTY: forward keystrokes to the shell process
    const inputDisposable = this._terminal.onData((data: string) => {
      this._session.write(data);
    });
    this._disposables.push(inputDisposable);

    // xterm.js resize → PTY resize
    const resizeDisposable = this._terminal.onResize(({ cols, rows }) => {
      if (this._opts.resizeDebounceMs > 0) {
        if (this._resizeTimer) clearTimeout(this._resizeTimer);
        this._resizeTimer = setTimeout(() => {
          this._session.resize(cols, rows);
        }, this._opts.resizeDebounceMs);
      } else {
        this._session.resize(cols, rows);
      }
    });
    this._disposables.push(resizeDisposable);

    // Session exit → notify but do not auto-dispose xterm
    this._session.once('exit', ({ code, signal }: { code: number | null; signal: string | null }) => {
      const msg = `\r\n[Process exited with code ${code ?? signal}]\r\n`;
      this._terminal.write(msg);
    });

    // Stash cleanup reference for the PTY listener
    this._disposables.push({
      dispose: () => this._session.off('data', ptyDataHandler),
    });
  }

  /** Tear down all event listeners and timers. Does NOT kill the PTY process. */
  dispose(): void {
    if (this._resizeTimer) clearTimeout(this._resizeTimer);
    for (const d of this._disposables) d.dispose();
    this._disposables = [];
    this._connected = false;
  }

  /** Whether the adapter is currently active. */
  get isConnected(): boolean {
    return this._connected;
  }
}
