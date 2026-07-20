// src/coaching/coaching-service.ts
import { Logger } from '../utils/logger';
import { AIResponse } from '../types/ai-types';

/**
 * CoachingService – provides optional advice or suggestions based on the AI response.
 * For now it simply returns a generic tip if the response contains the word "optimize".
 */
export class CoachingService {
  constructor() {
    Logger.info('CoachingService instantiated');
  }

  /**
   * Analyze the AI response and optionally generate a short coaching tip.
   */
  provideAdvice(response: AIResponse): string | undefined {
    if (/optimize/i.test(response.content)) {
      return 'Consider refactoring for better performance or readability.';
    }
    return undefined;
  }
}
