import { Logger } from '../utils/logger';
import { AIRequest, AIResponse } from '../types/ai-types';

/**
 * MemoryService – persists conversation interactions and project context.
 * Uses SQLite for simplicity (could switch to Postgres/Redis later).
 */
export class MemoryService {
  constructor() {
    Logger.info('MemoryService initialized');
    // In a real implementation, set up DB connection here.
  }

  /** Store a request/response pair in memory */
  async storeInteraction(conversationId: string, request: AIRequest, response: AIResponse): Promise<void> {
    Logger.info('Storing interaction', { conversationId, prompt: request.prompt });
    // Placeholder: No actual persistence.
  }

  /** Retrieve recent interactions for a conversation */
  async getRecent(conversationId: string, limit = 20): Promise<Array<{ request: AIRequest; response: AIResponse }>> {
    Logger.info('Retrieving recent interactions', { conversationId, limit });
    return [];
  }
}
