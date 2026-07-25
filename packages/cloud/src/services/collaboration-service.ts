/**
 * @nexus/cloud — Collaboration Service
 */

import { CollaborationManager } from '../collaboration/collaboration-manager';
import { CursorPosition, SelectionRange, SharedDebugState, SharedTerminalSession } from '../models/collaboration';

export class CollaborationService {
  constructor(private readonly collaborationManager: CollaborationManager) {}

  updateCursor(workspaceId: string, position: CursorPosition): void {
    this.collaborationManager.updateCursor(workspaceId, position);
  }

  getActiveCursors(workspaceId: string): CursorPosition[] {
    return this.collaborationManager.getCursors(workspaceId);
  }

  updateSelection(workspaceId: string, selection: SelectionRange): void {
    this.collaborationManager.updateSelection(workspaceId, selection);
  }

  getActiveSelections(workspaceId: string): SelectionRange[] {
    return this.collaborationManager.getSelections(workspaceId);
  }

  initTerminal(sessionId: string, ownerId: string): SharedTerminalSession {
    return this.collaborationManager.createTerminalSession(sessionId, ownerId);
  }

  joinTerminal(sessionId: string, userId: string, readOnly?: boolean): void {
    this.collaborationManager.joinTerminalSession(sessionId, userId, readOnly);
  }

  runTerminalCommand(sessionId: string, userId: string, command: string): void {
    this.collaborationManager.recordTerminalCommand(sessionId, userId, command);
  }

  getTerminal(sessionId: string): SharedTerminalSession | undefined {
    return this.collaborationManager.getTerminalSession(sessionId);
  }

  syncDebug(workspaceId: string, updates: Partial<SharedDebugState>): SharedDebugState {
    return this.collaborationManager.updateDebugState(workspaceId, updates);
  }

  getDebug(workspaceId: string): SharedDebugState | undefined {
    return this.collaborationManager.getDebugState(workspaceId);
  }
}
