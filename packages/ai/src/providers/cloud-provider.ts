import { ProviderConfig, AIResponse, AIRequest } from '../types/ai-types';
import { Logger } from '../utils/logger';
import axios from 'axios';

/** Simple Cloud provider using HTTP API (e.g., OpenAI) */
export class CloudProvider {
  private readonly config: ProviderConfig;

  constructor(config: ProviderConfig) {
    this.config = config;
  }

  /** Invoke a model with prompt, returns AIResponse */
  async invoke(modelId: string, prompt: string, metadata?: Record<string, any>): Promise<AIResponse> {
    Logger.info('CloudProvider invoke', { provider: this.config.id, modelId });
    // Basic HTTP call placeholder – in real code would handle auth, headers, payload.
    const response = await axios.post(this.config.endpoint + `/models/${modelId}/completions`, {
      prompt,
      ...metadata,
    }, {
      headers: { Authorization: `Bearer ${this.config.apiKey}` },
    }).catch(err => {
      Logger.error('CloudProvider request failed', err);
      throw err;
    });
    // Assume response data matches AIResponse shape.
    return response.data as AIResponse;
  }
}
