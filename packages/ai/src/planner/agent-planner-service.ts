// packages/agents/src/planner/agent-planner-service.ts
import { Logger } from '../utils/logger';
import { AgentRegistry } from '../registry/agent-registry';
import { OrchestratorPlan, OrchestratedTask } from '../types/agent-types';

/**
 * AgentPlannerService – decomposes a user request into an ordered set of
 * OrchestratedTasks and assigns each task to the best-suited agent.
 */
export class AgentPlannerService {
  constructor(private readonly registry: AgentRegistry) {
    Logger.info('AgentPlannerService initialized');
  }

  createPlan(requestId: string, userPrompt: string): OrchestratorPlan {
    // Decompose prompt into task segments (naive keyword split for now)
    const segments = this.decompose(userPrompt);

    const tasks: OrchestratedTask[] = segments.map((desc, idx) => {
      const mockTask = { id: `task-${idx}`, description: desc, assignedAgentId: '', dependsOn: [], status: 'pending' as const };
      const agent = this.registry.selectForTask(mockTask);
      return {
        ...mockTask,
        assignedAgentId: agent.id,
        dependsOn: idx === 0 ? [] : [`task-${idx - 1}`], // sequential by default
      };
    });

    const plan: OrchestratorPlan = {
      requestId,
      userPrompt,
      tasks,
      createdAt: new Date(),
    };

    Logger.info('Plan created', { requestId, tasks: tasks.length });
    return plan;
  }

  private decompose(prompt: string): string[] {
    // Split on sentence boundaries – each sentence becomes a task
    const sentences = prompt
      .split(/[.!?]+/)
      .map(s => s.trim())
      .filter(s => s.length > 3);
    return sentences.length ? sentences : [prompt];
  }
}
