import { ProviderConfig, AIResponse, AIRequest } from '../types/ai-types';
import { Logger } from '../utils/logger';
import axios from 'axios';

/** Simple Local provider using Ollama or similar HTTP API */
export class LocalProvider {
  private readonly config: ProviderConfig;

  constructor(config: ProviderConfig) {
    this.config = config;
  }

  /** Invoke a local model via HTTP endpoint */
  async invoke(modelId: string, prompt: string, metadata?: Record<string, any>): Promise<AIResponse> {
    Logger.info('LocalProvider invoke', { provider: this.config.id, modelId });
    // Ollama example: POST /api/generate
+    const url = `${this.config.endpoint}/api/generate`;
+    const payload = {
+      model: modelId,
+      prompt,
+      stream: false,
+      ...metadata,
+    };
+    try {
+      const response = await axios.post(url, payload);
+      return response.data as AIResponse;
+    } catch (err) {
+      Logger.error('LocalProvider request failed', err);
+      throw err;
+    }
+  }
}
