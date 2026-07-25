/**
 * @nexus/cloud — Collaboration Manager
 *
 * Aggregates real-time cursor/selection states, shared breakpoints,
 * variables, and console replication across collaborative workspaces.
 */

import { CursorPosition, SelectionRange, SharedDebugState, SharedTerminalSession } from '../models/collaboration';
import { CloudLogger } from '../utils/logger';

export class CollaborationManager {
  private readonly _logger = new CloudLogger('CollaborationManager');
  
  // States stored by workspaceId
  private readonly _cursors = new Map<string, Map<string, CursorPosition>>(); // workspaceId -> (userId -> Position)
  private readonly _selections = new Map<string, Map<string, SelectionRange>>(); // workspaceId -> (userId -> Selection)
  private readonly _terminalSessions = new Map<string, SharedTerminalSession>(); // sessionId -> Session
  private readonly _debugStates = new Map<string, SharedDebugState>(); // workspaceId -> DebugState

  /** Track live cursor positions */
  updateCursor(workspaceId: string, position: CursorPosition): void {
    let workspaceCursors = this._cursors.get(workspaceId);
    if (!workspaceCursors) {
      workspaceCursors = new Map();
      this._cursors.set(workspaceId, workspaceCursors);
    }
    workspaceCursors.set(position.userId, position);
  }

  /** Fetch active cursor positions */
  getCursors(workspaceId: string): CursorPosition[] {
    const wc = this._cursors.get(workspaceId);
    if (!wc) return [];
    return Array.from(wc.values());
  }

  /** Update user selection bounds */
  updateSelection(workspaceId: string, selection: SelectionRange): void {
    let workspaceSels = this._selections.get(workspaceId);
    if (!workspaceSels) {
      workspaceSels = new Map();
      this._selections.set(workspaceId, workspaceSels);
    }
    workspaceSels.set(selection.userId, selection);
  }

  getSelections(workspaceId: string): SelectionRange[] {
    const ws = this._selections.get(workspaceId);
    if (!ws) return [];
    return Array.from(ws.values());
  }

  /** Shared Terminal Management */
  createTerminalSession(sessionId: string, ownerId: string): SharedTerminalSession {
    const session: SharedTerminalSession = {
      sessionId,
      participants: [ownerId],
      readOnlyUsers: [],
      commandHistory: [],
    };
    this._terminalSessions.set(sessionId, session);
    this._logger.info(`Shared terminal session ${sessionId} created`);
    return session;
  }

  joinTerminalSession(sessionId: string, userId: string, readOnly = false): void {
    const session = this._terminalSessions.get(sessionId);
    if (!session) throw new Error(`Terminal session ${sessionId} not found`);

    if (!session.participants.includes(userId)) {
      session.participants.push(userId);
    }

    if (readOnly && !session.readOnlyUsers.includes(userId)) {
      session.readOnlyUsers.push(userId);
    }

    this._terminalSessions.set(sessionId, session);
    this._logger.info(`User ${userId} joined terminal ${sessionId} (readOnly=${readOnly})`);
  }

  recordTerminalCommand(sessionId: string, userId: string, command: string): void {
    const session = this._terminalSessions.get(sessionId);
    if (!session) throw new Error(`Terminal session ${sessionId} not found`);

    if (session.readOnlyUsers.includes(userId)) {
      throw new Error(`Permission denied: User ${userId} is read-only in this terminal`);
    }

    session.commandHistory.push(`${userId}: ${command}`);
    this._terminalSessions.set(sessionId, session);
  }

  getTerminalSession(sessionId: string): SharedTerminalSession | undefined {
    return this._terminalSessions.get(sessionId);
  }

  /** Shared Debugging Session Management */
  updateDebugState(workspaceId: string, updates: Partial<SharedDebugState>): SharedDebugState {
    let state = this._debugStates.get(workspaceId);
    if (!state) {
      state = {
        breakpoints: [],
        activeCallStack: [],
        variables: {},
        watches: [],
        consoleLogs: [],
        paused: false,
      };
    }

    state = {
      ...state,
      ...updates,
      breakpoints: updates.breakpoints ?? state.breakpoints,
      activeCallStack: updates.activeCallStack ?? state.activeCallStack,
      variables: updates.variables ? { ...state.variables, ...updates.variables } : state.variables,
      watches: updates.watches ?? state.watches,
      consoleLogs: updates.consoleLogs ? [...state.consoleLogs, ...updates.consoleLogs] : state.consoleLogs,
    };

    this._debugStates.set(workspaceId, state);
    return state;
  }

  getDebugState(workspaceId: string): SharedDebugState | undefined {
    return this._debugStates.get(workspaceId);
  }
}
