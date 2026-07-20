/**
 * @nexus/ai — AI Provider Abstractions & Service
 *
 * Defines the provider interface, context management, and completion pipeline.
 * Phase 1: Interface definitions and a null provider.
 * Phase 2: OpenAI, Anthropic, Google, and local model providers.
 */

import { TypedEventEmitter, generateId } from '@nexus/shared';
import type { IDisposable, ICancellationToken } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';

// ─── Types ────────────────────────────────────────────────────────────────────

export type AIRole = 'system' | 'user' | 'assistant';

export interface IAIMessage {
  role: AIRole;
  content: string;
}

export interface IAICompletionRequest {
  messages: IAIMessage[];
  maxTokens?: number;
  temperature?: number;
  stream?: boolean;
  cancellationToken?: ICancellationToken;
}

export interface IAICompletionResponse {
  id: string;
  content: string;
  model: string;
  usage: { promptTokens: number; completionTokens: number; totalTokens: number };
  finishReason: 'stop' | 'max_tokens' | 'cancelled' | 'error';
}

export interface IAIProvider {
  readonly id: string;
  readonly name: string;
  readonly isAvailable: boolean;
  complete(request: IAICompletionRequest): Promise<IAICompletionResponse>;
}

// ─── Events ───────────────────────────────────────────────────────────────────

type AIEvents = {
  'provider:changed': string;
  'request:started':  string; // request ID
  'request:completed': IAICompletionResponse;
  'request:failed':   { id: string; error: Error };
};

// ─── Null Provider (placeholder until real providers are configured) ───────────

export class NullAIProvider implements IAIProvider {
  public readonly id = 'null';
  public readonly name = 'No AI Provider';
  public readonly isAvailable = false;

  public async complete(_req: IAICompletionRequest): Promise<IAICompletionResponse> {
    throw new Error('No AI provider configured. Set one in Settings > AI.');
  }
}

// ─── AI Service ───────────────────────────────────────────────────────────────

export class AIService extends TypedEventEmitter<AIEvents> implements IDisposable {
  private readonly _log: ILogger;
  private readonly _providers: Map<string, IAIProvider> = new Map();
  private _activeProviderId: string = 'null';

  constructor() {
    super();
    this._log = Logger.create('AIService');
    // Register the null provider
    this._providers.set('null', new NullAIProvider());
  }

  /** Registers a provider. */
  public registerProvider(provider: IAIProvider): IDisposable {
    this._providers.set(provider.id, provider);
    this._log.info('AI provider registered', { id: provider.id, name: provider.name });
    return {
      dispose: () => {
        this._providers.delete(provider.id);
        if (this._activeProviderId === provider.id) {
          this._activeProviderId = 'null';
        }
      },
    };
  }

  /** Sets the active provider by ID. */
  public setProvider(providerId: string): void {
    if (!this._providers.has(providerId)) {
      throw new Error(`AI provider '${providerId}' is not registered.`);
    }
    this._activeProviderId = providerId;
    this._log.info('AI provider changed', { id: providerId });
    this.emit('provider:changed', providerId);
  }

  /** Returns the active provider. */
  public getActiveProvider(): IAIProvider {
    return this._providers.get(this._activeProviderId) ?? new NullAIProvider();
  }

  /** Sends a completion request through the active provider. */
  public async complete(request: IAICompletionRequest): Promise<IAICompletionResponse> {
    const requestId = generateId('req');
    const provider = this.getActiveProvider();

    if (!provider.isAvailable) {
      const err = new Error(`AI provider '${provider.id}' is not available.`);
      this.emit('request:failed', { id: requestId, error: err });
      throw err;
    }

    this._log.debug('AI completion request', { requestId, provider: provider.id });
    this.emit('request:started', requestId);

    try {
      const response = await provider.complete(request);
      this._log.debug('AI completion response', {
        requestId,
        tokens: response.usage.totalTokens,
        finishReason: response.finishReason,
      });
      this.emit('request:completed', response);
      return response;
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      this._log.error('AI completion failed', err);
      this.emit('request:failed', { id: requestId, error: err });
      throw err;
    }
  }

  public dispose(): void {
    this._providers.clear();
    this.removeAllListeners();
  }
}
