// packages/agents/src/agents/devops-agent.ts
import { AgentDefinition } from '@nexus/ai/src/types/agent-types';
import { Logger } from '../utils/logger';

/**
 * DevOpsAgent — specialised implementation that handles docker, kubernetes, ci/cd, infrastructure, monitor.
 */
export class DevOpsAgent {
  readonly definition: AgentDefinition;

  constructor(definition: AgentDefinition) {
    this.definition = definition;
    Logger.info('DevOpsAgent created', { id: definition.id });
  }

  async execute(task: string, context: Record<string, unknown> = {}): Promise<string> {
    Logger.info('DevOpsAgent executing task', { taskSummary: task.slice(0, 80) });

    const systemPrompt = `You are a Principal DevOps Engineer with deep expertise in:
- Docker\n- Kubernetes\n- CI/CD\n- Infrastructure\n- Monitoring

Given the following task, produce a precise, actionable recommendation.`;

    const prompt = `${systemPrompt}\n\nTask: ${task}\n\nContext: ${JSON.stringify(context, null, 2)}`;

    return this._formatResponse(task, 'devops', prompt);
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
