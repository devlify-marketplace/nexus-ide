// src/wakeword/wakeword-service.ts
import { EventEmitter } from 'events';
import { Logger } from '../utils/logger';

/**
 * WakewordService – detects a configured wake‑word in the audio stream.
 * In this mock version a simple timer triggers a "wake" event.
 */
export class WakewordService extends EventEmitter {
  private active = false;
  private timer?: NodeJS.Timeout;

  constructor(private readonly phrase: string = 'hey nexus') {
    super();
    Logger.info('WakewordService created', { phrase });
  }

  /** Start listening for the wake‑word */
  start(): void {
    if (this.active) return;
    this.active = true;
    Logger.info('WakewordService started');
    // Mock: fire after 5 seconds to simulate detection
    this.timer = setTimeout(() => {
      Logger.info('Wakeword detected (mock)');
      this.emit('wake');
    }, 5000);
  }

  /** Stop listening */
  stop(): void {
    if (!this.active) return;
    this.active = false;
    if (this.timer) clearTimeout(this.timer);
    Logger.info('WakewordService stopped');
    this.emit('stopped');
  }
}
