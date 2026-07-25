// packages/ai/src/orchestrator/orchestrator-service.ts
/**
 * Thin adapter: delegates to MasterOrchestrator in @nexus/agents.
 * Kept here so existing imports inside @nexus/ai still resolve.
 */
import { Logger } from '../utils/logger';
import { AIRequest, AIResponse } from '../types/ai-types';

export class OrchestratorService {
  constructor() {
    Logger.info('OrchestratorService (AI adapter) instantiated');
  }

  async handle(request: AIRequest): Promise<AIResponse> {
    Logger.info('OrchestratorService delegating to MasterOrchestrator', {
      requestId: request.conversationId,
    });
    // Lazy-require to avoid circular dependency and TS rootDir compilation errors
    let MasterOrchestrator: any = null;
    try {
      const agentsPkg = '@nexus/agents';
      const m = require(agentsPkg);
      MasterOrchestrator = m.MasterOrchestrator;
    } catch (e) {
      // ignore
    }

    if (!MasterOrchestrator) {
      // Fallback: return a stub response
      return { content: '[Orchestrator] Multi-agent package not loaded.', conversationId: request.conversationId };
    }

    const orchestrator = new MasterOrchestrator();
    const result = await orchestrator.handle(request.prompt, request.conversationId);
    return { content: result.mergedContent, conversationId: request.conversationId };
  }
}
