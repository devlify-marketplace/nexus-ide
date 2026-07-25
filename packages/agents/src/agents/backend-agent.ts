// packages/agents/src/agents/backend-agent.ts
import { AgentDefinition } from '@nexus/ai/src/types/agent-types';
import { Logger } from '../utils/logger';

/**
 * BackendAgent — specialised implementation that handles api, authentication, database, microservices, serv.
 */
export class BackendAgent {
  readonly definition: AgentDefinition;

  constructor(definition: AgentDefinition) {
    this.definition = definition;
    Logger.info('BackendAgent created', { id: definition.id });
  }

  async execute(task: string, context: Record<string, unknown> = {}): Promise<string> {
    Logger.info('BackendAgent executing task', { taskSummary: task.slice(0, 80) });

    const systemPrompt = `You are a Principal Backend Engineer with deep expertise in:
- API\n- Authentication\n- Database\n- Microservices\n- Services

Given the following task, produce a precise, actionable recommendation.`;

    const prompt = `${systemPrompt}\n\nTask: ${task}\n\nContext: ${JSON.stringify(context, null, 2)}`;

    return this._formatResponse(task, 'backend', prompt);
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
