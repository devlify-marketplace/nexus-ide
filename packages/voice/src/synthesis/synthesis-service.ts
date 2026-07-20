// src/synthesis/synthesis-service.ts
import { EventEmitter } from 'events';
import { Logger } from '../utils/logger';
import axios from 'axios';

/**
 * SynthesisService – converts text to speech.
 * In production this would call ElevenLabs, Azure TTS, etc. Here we emit a `audio` event with a placeholder Buffer.
 */
export class SynthesisService extends EventEmitter {
  private speaking = false;

  constructor() {
    super();
    Logger.info('SynthesisService created');
  }

  /** Generate speech from text (mock) */
  async synthesize(text: string): Promise<void> {
    if (this.speaking) {
      Logger.warn('Synthesis in progress, ignoring new request');
      return;
    }
    this.speaking = true;
    Logger.info('Synthesizing speech', { text });
    // Mock: pretend we call an external API and get a Buffer
    const fakeAudio = Buffer.from(`audio:${text}`);
    // Emit audio buffer (could be streamed in real impl)
    this.emit('audio', fakeAudio);
    this.speaking = false;
  }
}
