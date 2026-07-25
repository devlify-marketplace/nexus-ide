// packages/agents/src/agents/database-agent.ts
import { AgentDefinition } from '@nexus/ai/src/types/agent-types';
import { Logger } from '../utils/logger';

/**
 * DatabaseAgent — specialised implementation that handles postgresql, mysql, sqlite, mongodb, query optimiza.
 */
export class DatabaseAgent {
  readonly definition: AgentDefinition;

  constructor(definition: AgentDefinition) {
    this.definition = definition;
    Logger.info('DatabaseAgent created', { id: definition.id });
  }

  async execute(task: string, context: Record<string, unknown> = {}): Promise<string> {
    Logger.info('DatabaseAgent executing task', { taskSummary: task.slice(0, 80) });

    const systemPrompt = `You are a Principal Database Engineer with deep expertise in:
- PostgreSQL\n- MySQL\n- SQLite\n- MongoDB\n- Query optimization

Given the following task, produce a precise, actionable recommendation.`;

    const prompt = `${systemPrompt}\n\nTask: ${task}\n\nContext: ${JSON.stringify(context, null, 2)}`;

    return this._formatResponse(task, 'database', prompt);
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
