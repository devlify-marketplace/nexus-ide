import { ModelConfig } from '../types/ai-types';
import { Logger } from '../utils/logger';

/**
 * ModelService – registers models and selects appropriate model for a request.
 */
export class ModelService {
  private models: Map<string, ModelConfig> = new Map();
  private defaultModelId: string | null = null;

  constructor() {
    // Register a default example model (can be overridden later)
    const defaultModel: ModelConfig = {
      id: 'gpt-4o',
      providerId: 'openai',
      maxContextTokens: 128000,
      defaults: { temperature: 0.7, maxTokens: 1024 }
    };
    this.register(defaultModel);
    this.defaultModelId = defaultModel.id;
    Logger.info('ModelService initialized with default model');
  }

  register(model: ModelConfig): void {
    this.models.set(model.id, model);
    Logger.info('Model registered', { id: model.id });
  }

  /** Select model by ID or fallback to default */
  selectModel(modelId?: string): ModelConfig {
    if (modelId && this.models.has(modelId)) {
      return this.models.get(modelId)!;
    }
    if (this.defaultModelId && this.models.has(this.defaultModelId)) {
      return this.models.get(this.defaultModelId)!;
    }
    throw new Error('No model available for selection');
  }

  /** List all registered model IDs */
  list(): string[] {
    return Array.from(this.models.keys());
  }
}

/** @alias ModelService – kept for backward compatibility with ai-core.ts */
export { ModelService as ModelManager };
