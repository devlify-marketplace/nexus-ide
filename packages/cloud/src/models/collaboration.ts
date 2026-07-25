/**
 * @nexus/cloud — Collaboration Models
 */

export interface CursorPosition {
  userId: string;
  filePath: string;
  line: number;
  ch: number;
  updatedAt: number;
}

export interface SelectionRange {
  userId: string;
  filePath: string;
  startLine: number;
  startCh: number;
  endLine: number;
  endCh: number;
}

export interface PresenceState {
  userId: string;
  username: string;
  status: 'online' | 'busy' | 'away' | 'offline' | 'invisible';
  activeFile?: string;
  voiceActive: boolean;
  connectionQuality: 'good' | 'fair' | 'poor';
  typingInFile?: string;
  customStatusText?: string;
  lastSeen: number;
}

export interface CollaborativeEditEvent {
  workspaceId: string;
  userId: string;
  filePath: string;
  operation: 'insert' | 'delete';
  position: number;
  text: string;
  clock: Record<string, number>; // vector clock for CRDT conflict resolution
}

export interface SharedDebugState {
  breakpoints: Array<{ filePath: string; line: number; condition?: string; enabled: boolean }>;
  activeCallStack: Array<{ functionName: string; filePath: string; line: number }>;
  variables: Record<string, any>;
  watches: string[];
  consoleLogs: string[];
  paused: boolean;
  pausedReason?: string;
}

export interface SharedTerminalSession {
  sessionId: string;
  participants: string[];
  readOnlyUsers: string[];
  commandHistory: string[];
}
