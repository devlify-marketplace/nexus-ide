/**
 * @nexus/collaboration — Real-Time Collaboration Session
 */

export interface CursorPosition {
  userId: string;
  lineNumber: number;
  column: number;
}

export class CollaborationSession {
  private _cursors = new Map<string, CursorPosition>();

  updateCursor(userId: string, lineNumber: number, column: number): CursorPosition {
    const pos: CursorPosition = { userId, lineNumber, column };
    this._cursors.set(userId, pos);
    return pos;
  }

  getActiveCursors(): CursorPosition[] {
    return Array.from(this._cursors.values());
  }
}
