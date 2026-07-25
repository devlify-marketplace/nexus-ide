// packages/agents/src/scheduler/scheduler-service.ts
import { Logger } from '../utils/logger';
import { AgentDefinition, OrchestratedTask, AgentTaskResult } from '../types/agent-types';

/**
 * SchedulerService – responsible for executing an OrchestratedTask using the
 * assigned agent. Supports sequential and parallel execution strategies.
 *
 * In production this would invoke actual model APIs via the agent's tools.
 * For now each task returns a structured mock result.
 */
export class SchedulerService {
  constructor() {
    Logger.info('SchedulerService initialized');
  }

  /** Execute a single task via the given agent */
  async schedule(agent: AgentDefinition, task: OrchestratedTask): Promise<AgentTaskResult> {
    if (!agent.enabled) {
      throw new Error(`Agent ${agent.id} is disabled`);
    }

    Logger.info('Scheduling task', { agentId: agent.id, taskId: task.id });
    task.status = 'running';

    // Simulate async work
    const start = Date.now();
    await this.simulateWork(agent, task);
    const elapsed = Date.now() - start;

    // Update metrics
    agent.metrics.tasksCompleted++;
    agent.metrics.averageLatencyMs =
      (agent.metrics.averageLatencyMs * (agent.metrics.tasksCompleted - 1) + elapsed) /
      agent.metrics.tasksCompleted;
    agent.metrics.lastActiveAt = new Date();

    const result: AgentTaskResult = {
      agentId: agent.id,
      taskId: task.id,
      content: `[${agent.name}] Completed: ${task.description}`,
      confidence: 0.9,
      completedAt: new Date(),
    };

    task.status = 'done';
    task.result = result;
    Logger.info('Task completed', { agentId: agent.id, taskId: task.id, elapsedMs: elapsed });
    return result;
  }

  /** Execute multiple tasks in parallel, respecting dependency order */
  async scheduleAll(
    tasks: OrchestratedTask[],
    agentMap: Map<string, AgentDefinition>,
  ): Promise<AgentTaskResult[]> {
    // Very naive topological sort: tasks with no deps go first
    const completed = new Set<string>();
    const results: AgentTaskResult[] = [];

    while (results.length < tasks.length) {
      const ready = tasks.filter(
        t => t.status === 'pending' && t.dependsOn.every(d => completed.has(d)),
      );
      if (!ready.length) break; // circular dep or all done

      const batch = ready.map(task => {
        const agent = agentMap.get(task.assignedAgentId);
        if (!agent) throw new Error(`Agent not found: ${task.assignedAgentId}`);
        return this.schedule(agent, task);
      });

      const batchResults = await Promise.all(batch);
      batchResults.forEach(r => {
        completed.add(r.taskId);
        results.push(r);
      });
    }

    return results;
  }

  private async simulateWork(_agent: AgentDefinition, _task: OrchestratedTask): Promise<void> {
    await new Promise<void>(resolve => setTimeout(resolve, 10));
  }
}
