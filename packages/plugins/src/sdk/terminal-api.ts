/**
 * @nexus/plugins — SDK: Terminal API
 */

import type { PermissionEngine } from '../permissions/permission-engine';

export interface ITerminalSession {
  id: string;
  name: string;
  write(data: string): void;
  kill(): void;
  onData(handler: (data: string) => void): () => void;
}

export interface ITerminalAPI {
  create(name: string, shellPath?: string): ITerminalSession;
  getAll(): ITerminalSession[];
}

export class TerminalAPIImpl implements ITerminalAPI {
  private readonly _pluginId: string;
  private readonly _permissions: PermissionEngine;
  private readonly _sessions: Map<string, ITerminalSession> = new Map();

  constructor(pluginId: string, permissions: PermissionEngine) {
    this._pluginId = pluginId;
    this._permissions = permissions;
  }

  create(name: string, _shellPath?: string): ITerminalSession {
    if (!this._permissions.check(this._pluginId, 'terminal.spawn')) {
      throw new Error(`Plugin '${this._pluginId}' lacks permission: terminal.spawn`);
    }
    const id = `terminal-${Date.now()}`;
    const handlers: ((data: string) => void)[] = [];
    const session: ITerminalSession = {
      id, name,
      write: (_data) => { /* Delegates to host terminal */ },
      kill: () => { this._sessions.delete(id); },
      onData: (h) => { handlers.push(h); return () => { handlers.splice(handlers.indexOf(h), 1); }; },
    };
    this._sessions.set(id, session);
    return session;
  }

  getAll(): ITerminalSession[] {
    return [...this._sessions.values()];
  }
}
