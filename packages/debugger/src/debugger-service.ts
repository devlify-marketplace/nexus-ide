/**
 * @nexus/debugger — Debug Service
 *
 * Debug Adapter Protocol (DAP) abstraction layer.
 * Phase 1: session registry and breakpoint management stubs.
 * Phase 2: full DAP client implementation.
 */

import { TypedEventEmitter, generateId } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';

// ─── Types ────────────────────────────────────────────────────────────────────

export type DebugSessionStatus = 'inactive' | 'starting' | 'running' | 'paused' | 'stopped';

export interface IBreakpoint {
  id: string;
  uri: string;
  line: number;
  column?: number;
  enabled: boolean;
  condition?: string;
  hitCount?: number;
}

export interface IDebugSession {
  id: string;
  name: string;
  type: string; // e.g., 'node', 'python', 'chrome'
  status: DebugSessionStatus;
  startedAt: number;
  stoppedAt?: number;
}

export interface IStackFrame {
  id: number;
  name: string;
  uri: string;
  line: number;
  column: number;
}

// ─── Events ───────────────────────────────────────────────────────────────────

type DebuggerEvents = {
  'session:started':      IDebugSession;
  'session:stopped':      IDebugSession;
  'breakpoint:added':     IBreakpoint;
  'breakpoint:removed':   string; // breakpoint ID
  'breakpoint:verified':  IBreakpoint;
  'paused':               { sessionId: string; frames: IStackFrame[]; reason: string };
  'continued':            string; // sessionId
  'output':               { sessionId: string; category: string; output: string };
};

// ─── Debugger Service ─────────────────────────────────────────────────────────

export class DebuggerService extends TypedEventEmitter<DebuggerEvents> implements IDisposable {
  private readonly _log: ILogger;
  private readonly _sessions: Map<string, IDebugSession> = new Map();
  private readonly _breakpoints: Map<string, IBreakpoint> = new Map();
  private _activeSessionId: string | null = null;

  constructor() {
    super();
    this._log = Logger.create('DebuggerService');
  }

  /** Starts a debug session. Phase 1: stub. */
  public startSession(name: string, type = 'node'): IDebugSession {
    const session: IDebugSession = {
      id: generateId('dbg'),
      name, type,
      status: 'starting',
      startedAt: Date.now(),
    };
    this._sessions.set(session.id, session);
    this._activeSessionId = session.id;
    this._log.info('Debug session started (stub)', { id: session.id, type });
    session.status = 'running';
    this.emit('session:started', session);
    return session;
  }

  /** Stops the active debug session. Phase 1: stub. */
  public stopSession(sessionId: string): void {
    const session = this._sessions.get(sessionId);
    if (!session) { return; }
    session.status = 'stopped';
    session.stoppedAt = Date.now();
    this._sessions.delete(sessionId);
    if (this._activeSessionId === sessionId) { this._activeSessionId = null; }
    this._log.info('Debug session stopped (stub)', { id: sessionId });
    this.emit('session:stopped', session);
  }

  /** Adds a breakpoint. */
  public addBreakpoint(uri: string, line: number, condition?: string): IBreakpoint {
    const bp: IBreakpoint = {
      id: generateId('bp'), uri, line, enabled: true, condition,
    };
    this._breakpoints.set(bp.id, bp);
    this._log.debug('Breakpoint added', { uri, line });
    this.emit('breakpoint:added', bp);
    return bp;
  }

  /** Removes a breakpoint by ID. */
  public removeBreakpoint(id: string): void {
    if (this._breakpoints.delete(id)) {
      this._log.debug('Breakpoint removed', { id });
      this.emit('breakpoint:removed', id);
    }
  }

  /** Returns all breakpoints for a given URI. */
  public getBreakpoints(uri?: string): IBreakpoint[] {
    const all = [...this._breakpoints.values()];
    return uri ? all.filter((bp) => bp.uri === uri) : all;
  }

  public getActiveSession(): IDebugSession | undefined {
    return this._activeSessionId ? this._sessions.get(this._activeSessionId) : undefined;
  }

  public dispose(): void {
    this._sessions.clear();
    this._breakpoints.clear();
    this.removeAllListeners();
  }
}
