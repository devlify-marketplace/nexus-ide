// src/recognition/recognition-service.ts
import { EventEmitter } from 'events';
import { Logger } from '../utils/logger';

/**
 * RecognitionService – handles streaming speech‑to‑text.
 * In a real implementation this would pipe microphone audio to Whisper/Vosk.
 * Here we emit a `transcript` event with the provided text (mock).
 */
export class RecognitionService extends EventEmitter {
  private listening = false;

  constructor() {
    super();
    Logger.info('RecognitionService created');
  }

  /** Start listening – in mock mode just set flag */
  start(): void {
    if (this.listening) return;
    this.listening = true;
    Logger.info('RecognitionService started listening');
    // Real implementation would start audio capture & model inference.
  }

  /** Stop listening */
  stop(): void {
    if (!this.listening) return;
    this.listening = false;
    Logger.info('RecognitionService stopped listening');
    // Real implementation would stop audio capture.
  }

  /** Mock method to push a transcript (used in tests / demos) */
  mockTranscript(text: string): void {
    if (!this.listening) return;
    Logger.info('RecognitionService mock transcript', { text });
    this.emit('transcript', text);
  }
}
