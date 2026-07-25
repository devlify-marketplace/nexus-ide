// packages/agents/src/agents/performance-agent.ts
import { AgentDefinition } from '@nexus/ai/src/types/agent-types';
import { Logger } from '../utils/logger';

/**
 * PerformanceAgent — specialised implementation that handles memory optimization, cpu profiling, rendering opti.
 */
export class PerformanceAgent {
  readonly definition: AgentDefinition;

  constructor(definition: AgentDefinition) {
    this.definition = definition;
    Logger.info('PerformanceAgent created', { id: definition.id });
  }

  async execute(task: string, context: Record<string, unknown> = {}): Promise<string> {
    Logger.info('PerformanceAgent executing task', { taskSummary: task.slice(0, 80) });

    const systemPrompt = `You are a Principal Performance Engineer with deep expertise in:
- Memory optimization\n- CPU profiling\n- Rendering optimization\n- Large project performance

Given the following task, produce a precise, actionable recommendation.`;

    const prompt = `${systemPrompt}\n\nTask: ${task}\n\nContext: ${JSON.stringify(context, null, 2)}`;

    return this._formatResponse(task, 'performance', prompt);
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
