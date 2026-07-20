// src/conversation/conversation-service.ts
import { EventEmitter } from 'events';
import { Logger } from '../utils/logger';
import { RecognitionService } from '../recognition/recognition-service';
import { SynthesisService } from '../synthesis/synthesis-service';
import { AIRequest } from '@nexus/ai/src/types/ai-types';
import { AICore } from '@nexus/ai/src/core/ai-core';

/**
 * ConversationService – glues voice recognition, AI core, and synthesis.
 * Emits `assistantResponse` with text when AI replies.
 */
export class ConversationService extends EventEmitter {
  private readonly recognizer: RecognitionService;
  private readonly synthesizer: SynthesisService;
  private readonly aiCore: AICore;

  constructor() {
    super();
    this.recognizer = new RecognitionService();
    this.synthesizer = new SynthesisService();
    this.aiCore = new AICore();
    Logger.info('ConversationService initialized');

    // Wire recognizer -> AI -> synthesis
    this.recognizer.on('transcript', async (text: string) => {
      Logger.info('Received transcript', { text });
      const request: AIRequest = { prompt: text };
      try {
        const response = await this.aiCore.handle(request);
        const assistantMessage = response.content;
        this.emit('assistantResponse', assistantMessage);
        await this.synthesizer.synthesize(assistantMessage);
      } catch (e) {
        Logger.error('Conversation error', e);
      }
    });

    // Forward synthesized audio
    this.synthesizer.on('audio', (buffer: Buffer) => {
      this.emit('audio', buffer);
    });
  }

  start() {
    this.recognizer.start();
    Logger.info('ConversationService started');
  }

  stop() {
    this.recognizer.stop();
    Logger.info('ConversationService stopped');
  }
}
