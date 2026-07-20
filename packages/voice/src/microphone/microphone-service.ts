// src/microphone/microphone-service.ts
import { EventEmitter } from 'events';
import { Logger } from '../utils/logger';
import record from 'node-record-lpcm16';

/**
 * MicrophoneService – captures audio from the default microphone and emits raw PCM chunks.
 * In a production environment this would handle multiple devices, sample rate conversion,
 * and echo‑cancellation. Here we provide a simple wrapper around `node-record-lpcm16`.
 */
export class MicrophoneService extends EventEmitter {
  private recording?: ReturnType<typeof record.record>;

  constructor() {
    super();
    Logger.info('MicrophoneService initialized');
  }

  /** Start capturing audio */
  start(): void {
    if (this.recording) {
      Logger.warn('Microphone already recording');
      return;
    }
    Logger.info('MicrophoneService start capturing');
    this.recording = record.record({
      sampleRate: 16000,
      channels: 1,
      threshold: 0,
      verbose: false,
    });
    this.recording.stream().on('data', (chunk: Buffer) => {
      this.emit('audio', chunk);
    });
    this.recording.stream().on('error', (err: Error) => {
      Logger.error('Microphone capture error', err);
      this.emit('error', err);
    });
  }

  /** Stop capturing audio */
  stop(): void {
    if (!this.recording) {
      Logger.warn('Microphone not started');
      return;
    }
    this.recording.stop();
    this.recording = undefined;
    Logger.info('MicrophoneService stopped');
    this.emit('stopped');
  }
}
