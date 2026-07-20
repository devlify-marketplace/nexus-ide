/**
 * @nexus/terminal — Terminal Service
 *
 * Orchestrates multiple interactive terminal sessions, acting as the main controller.
 */

import { EventEmitter } from 'events';
import { randomUUID } from 'crypto';
import { TerminalSession } from '../sessions/terminal-session';
import { ITerminalSessionOptions, ITerminalDimensions } from '../models';
import { ShellService } from './shell-service';
import { EnvironmentService } from './environment-service';

export class TerminalService extends EventEmitter {
  private readonly _sessions: Map<string, TerminalSession> = new Map();
  private readonly _shellService: ShellService;
  private readonly _envService: EnvironmentService;

  constructor(shellService: ShellService, envService: EnvironmentService) {
    super();
    this._shellService = shellService;
    this._envService = envService;
  }

  /**
   * Create a new terminal session.
   */
  public createSession(options: ITerminalSessionOptions = {}): TerminalSession {
    const id = randomUUID();
    
    // Resolve shell executable
    let shell = options.shell;
    let args = options.args;
    
    if (!shell) {
      const defaultProfile = this._shellService.getDefaultProfile();
      shell = defaultProfile.executable;
      args = args || defaultProfile.args || [];
    }

    // Resolve environment
    const baseEnv = this._envService.getEnvironment();
    const sessionEnv = { ...baseEnv, ...(options.env || {}) };

    const sessionOptions: ITerminalSessionOptions = {
      ...options,
      shell,
      args,
      env: sessionEnv,
    };

    const session = new TerminalSession(id, sessionOptions);

    // Forward events
    session.on('data', (data: string) => this.emit('session:data', id, data));
    session.on('title', (title: string) => this.emit('session:title', id, title));
    session.on('exit', (result) => {
      this.emit('session:exit', id, result);
      this.destroySession(id);
    });
    session.on('error', (error) => this.emit('session:error', id, error));

    this._sessions.set(id, session);
    this.emit('session:created', id);
    
    return session;
  }

  /**
   * Get an active terminal session by ID.
   */
  public getSession(id: string): TerminalSession | undefined {
    return this._sessions.get(id);
  }

  /**
   * Get all active sessions.
   */
  public getAllSessions(): TerminalSession[] {
    return Array.from(this._sessions.values());
  }

  /**
   * Write data (stdin) to a specific session.
   */
  public write(id: string, data: string): void {
    const session = this._sessions.get(id);
    if (session) {
      session.write(data);
    }
  }

  /**
   * Resize a specific session.
   */
  public resize(id: string, dimensions: ITerminalDimensions): void {
    const session = this._sessions.get(id);
    if (session) {
      session.resize(dimensions);
    }
  }

  /**
   * Destroy a terminal session gracefully.
   */
  public destroySession(id: string): void {
    const session = this._sessions.get(id);
    if (session) {
      session.dispose();
      this._sessions.delete(id);
      this.emit('session:destroyed', id);
    }
  }

  /**
   * Destroy all sessions (for shutdown).
   */
  public dispose(): void {
    for (const id of this._sessions.keys()) {
      this.destroySession(id);
    }
    this.removeAllListeners();
  }
}
