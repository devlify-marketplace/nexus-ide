import { Logger } from '../utils/logger';

export class EmbeddingService {
  constructor() {
    Logger.info('EmbeddingService instantiated');
  }

  async generate(text: string): Promise<number[]> {
    // Stub implementation
    return [0.1, 0.2, 0.3];
  }
}
