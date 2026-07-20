// src/speaker/speaker-service.ts
import { EventEmitter } from 'events';
import { Logger } from '../utils/logger';

/**
 * SpeakerService – plays raw PCM audio buffers to the default audio output.
 * In a full implementation this would manage audio devices, volume, and playback queue.
 */
export class SpeakerService extends EventEmitter {
  constructor() {
    super();
    Logger.info('SpeakerService initialized');
  }

  /** Play a Buffer containing PCM audio */
  play(buffer: Buffer): void {
    Logger.info('SpeakerService playing audio', { size: buffer.length });
    // Placeholder: In a real app you would pipe to a playback library (e.g., speaker, Web Audio).
    this.emit('played', buffer);
  }
}
