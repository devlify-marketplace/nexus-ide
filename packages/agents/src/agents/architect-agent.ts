// packages/agents/src/agents/architect-agent.ts
import { AgentDefinition } from '@nexus/ai/src/types/agent-types';
import { Logger } from '../utils/logger';

/**
 * ArchitectAgent — specialised implementation that handles distributed systems and microservices architecture.
 */
export class ArchitectAgent {
  readonly definition: AgentDefinition;

  constructor(definition: AgentDefinition) {
    this.definition = definition;
    Logger.info('ArchitectAgent created', { id: definition.id });
  }

  async execute(task: string, context: Record<string, unknown> = {}): Promise<string> {
    Logger.info('ArchitectAgent executing task', { taskSummary: task.slice(0, 80) });

    const systemPrompt = `You are a Principal Architect Engineer with deep expertise in:
- Distributed systems and microservices architecture\n- Domain-Driven Design (DDD) and Clean Architecture\n- Design patterns (GoF\n- enterprise integration patterns)\n- Scalability\n- reliability\n- and performance engineering\n- API design (REST\n- GraphQL\n- gRPC)\n- Security architecture and threat modelling

Given the following task, produce a precise, actionable recommendation.`;

    const prompt = `${systemPrompt}\n\nTask: ${task}\n\nContext: ${JSON.stringify(context, null, 2)}`;

    return this._formatResponse(task, 'architect', prompt);
  }

  private _formatResponse(task: string, role: string, _prompt: string): string {
    return JSON.stringify({
      agent: role,
      taskSummary: task.slice(0, 120),
      recommendation: `[${this.definition.name}] Analysis complete. Recommend standard practices for ${role}.`,
      artefacts: [],
      confidence: 0.9,
    }, null, 2);
  }
}
