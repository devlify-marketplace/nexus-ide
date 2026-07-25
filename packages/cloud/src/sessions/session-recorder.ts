/**
 * @nexus/cloud — Session Recorder & Replayer
 *
 * Records editor, terminal, debug, voice, and presence streams, supporting
 * interactive event replay simulations with custom speed scaling.
 */

import { SessionEvent, SessionRecording } from '../models/session';
import { CloudLogger } from '../utils/logger';

export class SessionRecorder {
  private readonly _logger = new CloudLogger('SessionRecorder');
  private readonly _recordings = new Map<string, SessionRecording>();
  private readonly _eventStreams = new Map<string, SessionEvent[]>(); // recordingId -> EventStream
  private _activeRecordingId?: string;

  /** Start a new session recording */
  startRecording(workspaceId: string, creatorId: string): string {
    const id = `rec-${Date.now()}`;
    const recording: SessionRecording = {
      id,
      workspaceId,
      creatorId,
      startTime: Date.now(),
      eventsCount: 0,
      recordingSize: 0,
      isPublic: false,
    };

    this._recordings.set(id, recording);
    this._eventStreams.set(id, []);
    this._activeRecordingId = id;
    this._logger.info(`Session recording ${id} started for workspace ${workspaceId}`);
    return id;
  }

  /** Append a new event to the active recording stream */
  recordEvent(type: SessionEvent['type'], userId: string, payload: any): void {
    if (!this._activeRecordingId) return;

    const stream = this._eventStreams.get(this._activeRecordingId);
    const rec = this._recordings.get(this._activeRecordingId);
    if (!stream || !rec) return;

    const event: SessionEvent = {
      timestamp: Date.now() - rec.startTime,
      type,
      userId,
      payload,
    };

    stream.push(event);
    rec.eventsCount = stream.length;
    // Estimate size based on character count of string representation
    rec.recordingSize += JSON.stringify(event).length;
    this._recordings.set(this._activeRecordingId, rec);
  }

  /** Stop active session recording */
  stopRecording(): SessionRecording {
    if (!this._activeRecordingId) {
      throw new Error('No active recording session currently running');
    }

    const rec = this._recordings.get(this._activeRecordingId);
    if (!rec) throw new Error('Active recording registry not found');

    rec.endTime = Date.now();
    rec.durationMs = rec.endTime - rec.startTime;
    this._recordings.set(this._activeRecordingId, rec);

    const stoppedId = this._activeRecordingId;
    this._activeRecordingId = undefined;
    this._logger.info(`Session recording ${stoppedId} stopped`);
    return rec;
  }

  /** Simulate playing back recorded events, invoking a callback for each event */
  async replay(
    recordingId: string,
    onEvent: (event: SessionEvent) => void,
    options: { speed?: number; immediate?: boolean } = {}
  ): Promise<void> {
    const stream = this._eventStreams.get(recordingId);
    if (!stream) {
      throw new Error(`Recording stream ${recordingId} not found`);
    }

    this._logger.info(`Starting replay of session ${recordingId} with ${stream.length} events`);
    const speed = options.speed || 1.0;

    let lastTimestamp = 0;
    for (const event of stream) {
      if (!options.immediate) {
        const delay = (event.timestamp - lastTimestamp) / speed;
        if (delay > 0) {
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
      onEvent(event);
      lastTimestamp = event.timestamp;
    }

    this._logger.info(`Replay of session ${recordingId} completed`);
  }

  getRecording(recordingId: string): SessionRecording | undefined {
    return this._recordings.get(recordingId);
  }

  getEventStream(recordingId: string): SessionEvent[] | undefined {
    return this._eventStreams.get(recordingId);
  }
}
