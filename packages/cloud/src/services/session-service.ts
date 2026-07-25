/**
 * @nexus/cloud — Session Recording Service
 */

import { SessionRecorder } from '../sessions/session-recorder';
import { SessionEvent, SessionRecording } from '../models/session';

export class SessionService {
  constructor(private readonly sessionRecorder: SessionRecorder) {}

  start(workspaceId: string, creatorId: string): string {
    return this.sessionRecorder.startRecording(workspaceId, creatorId);
  }

  record(type: SessionEvent['type'], userId: string, payload: any): void {
    this.sessionRecorder.recordEvent(type, userId, payload);
  }

  stop(): SessionRecording {
    return this.sessionRecorder.stopRecording();
  }

  async play(
    recordingId: string,
    onEvent: (event: SessionEvent) => void,
    options?: { speed?: number; immediate?: boolean }
  ): Promise<void> {
    return this.sessionRecorder.replay(recordingId, onEvent, options);
  }

  getRecordingMetadata(recordingId: string): SessionRecording | undefined {
    return this.sessionRecorder.getRecording(recordingId);
  }
}
