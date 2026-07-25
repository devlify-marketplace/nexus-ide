/**
 * @nexus/cloud — Session Models
 */

export type SessionEventType =
  | 'edit'
  | 'terminal'
  | 'voice'
  | 'debug'
  | 'presence';

export interface SessionEvent {
  timestamp: number;
  type: SessionEventType;
  userId: string;
  payload: any;
}

export interface SessionRecording {
  id: string;
  workspaceId: string;
  creatorId: string;
  startTime: number;
  endTime?: number;
  durationMs?: number;
  eventsCount: number;
  recordingSize: number;
  isPublic: boolean;
  metadata?: Record<string, any>;
}
