import { ProviderConfig } from '../types/ai-types';
import { Logger } from '../utils/logger';
import { CloudProvider } from './cloud-provider';
import { LocalProvider } from './local-provider';

/**
 * Manages registration and retrieval of AI providers (cloud & local).
 */
export class ProviderManager {
  private providers: Map<string, CloudProvider | LocalProvider> = new Map();

  constructor() {
    // Initialize with built‑in providers (can be extended later)
    // Example placeholder providers
    this.register({ id: 'openai', name: 'OpenAI', endpoint: 'https://api.openai.com/v1', options: {} }, 'cloud');
    this.register({ id: 'ollama', name: 'Ollama', endpoint: 'http://localhost:11434', options: {} }, 'local');
    Logger.info('ProviderManager initialized with built‑in providers');
  }

  /** Register a provider (type indicates cloud vs local) */
  register(config: ProviderConfig, type: 'cloud' | 'local'): void {
    const provider = type === 'cloud' ? new CloudProvider(config) : new LocalProvider(config);
    this.providers.set(config.id, provider);
    Logger.info('Provider registered', { id: config.id, type });
  }

  /** Retrieve a provider by its ID */
  getProvider(id: string): CloudProvider | LocalProvider {
    const provider = this.providers.get(id);
    if (!provider) {
      throw new Error(`Provider ${id} not found`);
    }
    return provider;
  }

  /** List all registered provider IDs */
  list(): string[] {
    return Array.from(this.providers.keys());
  }
}
