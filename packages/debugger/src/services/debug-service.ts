/**
 * @nexus/debugger — Debug Service
 *
 * High‑level facade that manages multiple DebugSession instances, forwards
 * events, and provides API for the UI layer.
 */

import { EventEmitter } from 'events';
import { DebugConfiguration, DebugSessionInfo, Breakpoint, Thread, StackFrame, Variable } from '../models/debugger';
import { DebugSession } from '../sessions/debug-session';
import { randomUUID } from 'crypto';

export class DebugService extends EventEmitter {
  private readonly _sessions: Map<string, DebugSession> = new Map();
  private readonly _infos: Map<string, DebugSessionInfo> = new Map();

  /** Create and start a new debugging session */
  public async start(config: DebugConfiguration): Promise<string> {
    const session = new DebugSession(config);
    const id = session.id;
    this._sessions.set(id, session);

    // listen to generic events and re‑emit with session id prefix
    session.on('event', (evt) => this.emit('session:event', id, evt));
    session.on('stderr', (msg) => this.emit('session:stderr', id, msg));
    session.on('exit', (info) => this.emit('session:exit', id, info));

    // initialise and launch/attach based on request type
    await session.initialize();
    if (config.request === 'launch') {
      await session.launch();
    } else {
      await session.attach();
    }

    const info: DebugSessionInfo = {
      id,
      configuration: config,
      state: 'running',
      threads: [],
    };
    this._infos.set(id, info);
    this.emit('session:started', id);
    return id;
  }

  /** Stop a debugging session */
  public async stop(id: string, restart = false): Promise<void> {
    const session = this._sessions.get(id);
    if (!session) return;
    await session.disconnect(restart);
    session.dispose();
    this._sessions.delete(id);
    this._infos.delete(id);
    this.emit('session:stopped', id);
  }

  /** Restart a session (stop then start with same config) */
  public async restart(id: string): Promise<string> {
    const info = this._infos.get(id);
    if (!info) throw new Error('Session not found');
    await this.stop(id, true);
    return this.start(info.configuration);
  }

  /** Set breakpoints for a source file */
  public async setBreakpoints(id: string, source: string, breakpoints: Breakpoint[]): Promise<void> {
    const session = this._sessions.get(id);
    if (!session) throw new Error('Session not found');
    await session.setBreakpoints(source, breakpoints);
    this.emit('session:breakpointsUpdated', id, source, breakpoints);
  }

  /** Basic execution controls */
  public continue(id: string, threadId: number): Promise<any> {
    const session = this._sessions.get(id);
    if (!session) throw new Error('Session not found');
    return session.continue(threadId);
  }
  public pause(id: string, threadId: number): Promise<any> {
    const session = this._sessions.get(id);
    if (!session) throw new Error('Session not found');
    return session.pause(threadId);
  }
  public next(id: string, threadId: number): Promise<any> {
    const session = this._sessions.get(id);
    if (!session) throw new Error('Session not found');
    return session.next(threadId);
  }
  public stepIn(id: string, threadId: number): Promise<any> {
    const session = this._sessions.get(id);
    if (!session) throw new Error('Session not found');
    return session.stepIn(threadId);
  }
  public stepOut(id: string, threadId: number): Promise<any> {
    const session = this._sessions.get(id);
    if (!session) throw new Error('Session not found');
    return session.stepOut(threadId);
  }

  /** Retrieve basic session info */
  public getSessionInfo(id: string): DebugSessionInfo | undefined {
    return this._infos.get(id);
  }

  /** Dispose all sessions (e.g., on app shutdown) */
  public dispose(): void {
    for (const id of this._sessions.keys()) {
      const s = this._sessions.get(id);
      s?.dispose();
    }
    this._sessions.clear();
    this._infos.clear();
    this.removeAllListeners();
  }
}
