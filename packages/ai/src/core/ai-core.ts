import { ProviderConfig, ModelConfig, AIRequest, AIResponse } from '../types/ai-types';
import { Logger } from '../utils/logger';
import { ProviderManager } from '../providers/provider-manager';
import { ModelManager } from '../models/model-service';
import { MemoryService } from '../memory/memory-service';
import { ContextService } from '../context/context-service';
import { EmbeddingService } from '../embeddings/embedding-service';
import { ToolService } from '../tools/tool-service';
import { PromptService } from '../prompts/prompt-service';
import { ConversationService } from '../conversations/conversation-service';
import { SemanticSearchService } from '../semantic-search/semantic-search-service';

/**
 * @nexus/ai — Core AI Engine
 * Orchestrates request routing, context preparation, provider/model selection, execution, and tool handling.
 */
export class AICore {
  private readonly providerManager: ProviderManager;
  private readonly modelManager: ModelManager;
  private readonly memory: MemoryService;
  private readonly context: ContextService;
  private readonly embeddings: EmbeddingService;
  private readonly tools: ToolService;
  private readonly prompts: PromptService;
  private readonly conversations: ConversationService;
  private readonly semanticSearch: SemanticSearchService;

  constructor() {
    this.providerManager = new ProviderManager();
    this.modelManager = new ModelManager();
    this.memory = new MemoryService();
    this.context = new ContextService();
    this.embeddings = new EmbeddingService();
    this.tools = new ToolService();
    this.prompts = new PromptService();
    this.conversations = new ConversationService();
    this.semanticSearch = new SemanticSearchService();
    Logger.info('AICore instantiated');
  }

  /** Main entry point for processing an AI request */
  async handle(request: AIRequest): Promise<AIResponse> {
    try {
      // 1. Retrieve or create conversation context
      const conv = await this.conversations.getOrCreate(request.conversationId);

      // 2. Build enriched prompt using ContextService and PromptService
      const contextData = await this.context.build(request.metadata ?? {});
      const prompt = await this.prompts.render(request.prompt, contextData);

      // 3. Choose model (default or from metadata)
      const model = this.modelManager.selectModel(request.metadata?.modelId);

      // 4. Route to provider and execute
      const provider = this.providerManager.getProvider(model.providerId);
      const response = await provider.invoke(model.id, prompt, request.metadata);

      // 5. Process tool calls if any
      if (response.toolCalls && response.toolCalls.length) {
        for (const call of response.toolCalls) {
          await this.tools.execute(call.name, call.arguments);
        }
      }

      // 6. Store in memory
      await this.memory.storeInteraction(conv.id, request, response);

      Logger.info('AI request handled', { conversationId: conv.id, model: model.id });
      return response;
    } catch (e) {
      Logger.error('AICore handling error', e);
      throw e;
    }
  }
}
