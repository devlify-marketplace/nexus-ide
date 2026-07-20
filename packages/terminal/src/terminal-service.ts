/**
 * @nexus/terminal — Terminal Types & Service
 *
 * Abstractions for terminal session management.
 * Phase 1: in-memory session registry with placeholder process spawning.
 * Phase 2: backed by node-pty + xterm.js.
 */

import { TypedEventEmitter, generateId } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';

// ─── Types ────────────────────────────────────────────────────────────────────

export type TerminalStatus = 'active' | 'exited' | 'killed';

export interface ITerminalSession {
  id: string;
  title: string;
  shell: string;
  cwd: string;
  status: TerminalStatus;
  pid?: number;
  createdAt: number;
  exitCode?: number;
}

export interface ITerminalDimensions {
  cols: number;
  rows: number;
}

// ─── Events ───────────────────────────────────────────────────────────────────

type TerminalEvents = {
  'session:created':  ITerminalSession;
  'session:destroyed': string; // session ID
  'session:exited':   { id: string; exitCode: number };
  'output:received':  { id: string; data: string };
  'active:changed':   string | null;
};

// ─── Terminal Service ─────────────────────────────────────────────────────────

export class TerminalService extends TypedEventEmitter<TerminalEvents> implements IDisposable {
  private readonly _log: ILogger;
  private readonly _sessions: Map<string, ITerminalSession> = new Map();
  private _activeId: string | null = null;

  constructor() {
    super();
    this._log = Logger.create('TerminalService');
  }

  /**
   * Creates a new terminal session.
   * Phase 1: placeholder — does not spawn a real process.
   */
  public create(options?: { shell?: string; cwd?: string; title?: string }): ITerminalSession {
    const session: ITerminalSession = {
      id: generateId('term'),
      title: options?.title ?? `Terminal ${this._sessions.size + 1}`,
      shell: options?.shell ?? (process.platform === 'win32' ? 'cmd.exe' : '/bin/bash'),
      cwd: options?.cwd ?? process.cwd(),
      status: 'active',
      createdAt: Date.now(),
    };

    this._sessions.set(session.id, session);
    this._activeId = session.id;

    this._log.info('Terminal session created', { id: session.id, shell: session.shell });
    this.emit('session:created', session);
    this.emit('active:changed', session.id);

    return session;
  }

  /**
   * Destroys a terminal session.
   */
  public destroy(sessionId: string): void {
    const session = this._sessions.get(sessionId);
    if (!session) { return; }

    session.status = 'killed';
    this._sessions.delete(sessionId);

    if (this._activeId === sessionId) {
      const remaining = [...this._sessions.keys()];
      this._activeId = remaining.length > 0 ? remaining[remaining.length - 1]! : null;
      this.emit('active:changed', this._activeId);
    }

    this._log.info('Terminal session destroyed', { id: sessionId });
    this.emit('session:destroyed', sessionId);
  }

  /**
   * Sends input to a terminal session.
   * Phase 1: stub.
   */
  public sendInput(_sessionId: string, _data: string): void {
    this._log.trace('Terminal input (stub)', { sessionId: _sessionId });
  }

  /**
   * Resizes a terminal session.
   * Phase 1: stub.
   */
  public resize(_sessionId: string, _dimensions: ITerminalDimensions): void {
    this._log.trace('Terminal resize (stub)', { sessionId: _sessionId });
  }

  public getSessions(): ITerminalSession[] {
    return [...this._sessions.values()];
  }

  public getActiveSession(): ITerminalSession | undefined {
    return this._activeId ? this._sessions.get(this._activeId) : undefined;
  }

  public setActive(sessionId: string): void {
    if (this._sessions.has(sessionId)) {
      this._activeId = sessionId;
      this.emit('active:changed', sessionId);
    }
  }

  public dispose(): void {
    this._sessions.clear();
    this.removeAllListeners();
  }
}
