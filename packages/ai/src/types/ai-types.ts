/*
 * @nexus/ai — Common AI types
 */

export interface AIRequest {
  /** The user prompt or input */
  prompt: string;
  /** Optional conversation identifier for stateful interactions */
  conversationId?: string;
  /** Additional meta information (e.g., file context, UI location) */
  metadata?: Record<string, any>;
}

export interface AIResponse {
  /** Generated text from the model */
  content: string;
  /** Optional conversation identifier echoed back from the request */
  conversationId?: string;
  /** Tokens used for request/response (optional) */
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  /** Any tool calls the model requested */
  toolCalls?: Array<{ name: string; arguments: Record<string, any> }>;
}

export interface ProviderConfig {
  /** Unique identifier for the provider (e.g., 'openai', 'ollama') */
  id: string;
  /** Human readable name */
  name: string;
  /** API endpoint or local server URL */
  endpoint: string;
  /** Optional API key – will be encrypted by SecurityService */
  apiKey?: string;
  /** Additional provider‑specific options */
  options?: Record<string, any>;
}

export interface ModelConfig {
  /** Model identifier (e.g., 'gpt-4o', 'llama-2-7b') */
  id: string;
  /** Provider that supplies the model */
  providerId: string;
  /** Maximum context length in tokens */
  maxContextTokens: number;
  /** Estimated token overhead per request */
  tokenOverhead?: number;
  /** Default generation parameters */
  defaults?: {
    temperature?: number;
    topP?: number;
    maxTokens?: number;
    streaming?: boolean;
  };
}
