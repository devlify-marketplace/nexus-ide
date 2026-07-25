import { Logger } from '../utils/logger';

export class PromptService {
  constructor() {
    Logger.info('PromptService instantiated');
  }

  async render(prompt: string, contextData: Record<string, any>): Promise<string> {
    // Stub implementation
    return prompt;
  }
}
