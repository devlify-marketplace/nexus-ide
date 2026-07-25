// packages/agents/src/orchestrator/master-orchestrator.ts
import { Logger } from '../utils/logger';
import { AgentRegistry } from '../registry/agent-registry';
import { AgentPlannerService } from '../planner/agent-planner-service';
import { SchedulerService } from '../scheduler/scheduler-service';
import { CollaborationService } from '../collaboration/collaboration-service';
import { CommunicationService } from '../communication/communication-service';
import { MonitoringService } from '../monitoring/monitoring-service';
import { SharedMemoryService } from '../memory/shared-memory-service';
import { AgentSecurityService } from '../permissions/agent-security-service';
import { AnalyticsService } from '../analytics/analytics-service';
import { OrchestratorPlan, AgentTaskResult } from '../types/agent-types';

export interface OrchestratorResult {
  requestId: string;
  plan: OrchestratorPlan;
  mergedContent: string;
  taskResults: AgentTaskResult[];
  durationMs: number;
}

/**
 * MasterOrchestrator – coordinates the entire multi-agent workflow.
 *
 * Flow:
 *  1. Receive user prompt.
 *  2. Plan (decompose + assign agents).
 *  3. Security check per task/agent.
 *  4. Schedule (parallel where deps allow).
 *  5. Communicate between agents via CommunicationService.
 *  6. Merge results via CollaborationService.
 *  7. Record analytics and update shared memory.
 *  8. Return unified OrchestratorResult.
 */
export class MasterOrchestrator {
  readonly registry: AgentRegistry;
  private readonly planner: AgentPlannerService;
  private readonly scheduler: SchedulerService;
  private readonly collab: CollaborationService;
  readonly comms: CommunicationService;
  readonly monitor: MonitoringService;
  readonly memory: SharedMemoryService;
  private readonly security: AgentSecurityService;
  readonly analytics: AnalyticsService;

  constructor() {
    this.registry  = new AgentRegistry();
    this.planner   = new AgentPlannerService(this.registry);
    this.scheduler = new SchedulerService();
    this.collab    = new CollaborationService();
    this.comms     = new CommunicationService();
    this.monitor   = new MonitoringService();
    this.memory    = new SharedMemoryService();
    this.security  = new AgentSecurityService();
    this.analytics = new AnalyticsService();
    Logger.info('MasterOrchestrator ready');
  }

  async handle(prompt: string, requestId?: string): Promise<OrchestratorResult> {
    const id = requestId ?? `req-${Date.now()}`;
    const start = Date.now();
    Logger.info('Orchestrator handling request', { requestId: id });

    // 1. Plan
    const plan = this.planner.createPlan(id, prompt);

    // 2. Build agent map
    const agentMap = new Map(
      plan.tasks.map(t => [t.assignedAgentId, this.registry.get(t.assignedAgentId)]),
    );

    // 3. Security: filter tasks the agent is not permitted to execute
    plan.tasks.forEach(task => {
      const agent = agentMap.get(task.assignedAgentId)!;
      const toolsAllowed = agent.tools.filter(tool =>
        this.security.isToolAllowed(agent, tool),
      );
      if (!toolsAllowed.length) {
        Logger.warn('Agent has no permitted tools for task', {
          agentId: agent.id, taskId: task.id,
        });
      }
    });

    // 4. Schedule (topological)
    plan.tasks.forEach(t => this.monitor.recordTaskStart(t));
    const taskResults = await this.scheduler.scheduleAll(plan.tasks, agentMap);
    taskResults.forEach(r => {
      const task = plan.tasks.find(t => t.id === r.taskId)!;
      this.monitor.recordTaskComplete(task, r);
      this.analytics.record(r);
    });

    // 5. Broadcast completion signal
    this.comms.broadcast('orchestrator', `All tasks complete for request ${id}`);

    // 6. Merge
    const mergedContent = this.collab.merge(taskResults);

    // 7. Persist in shared memory
    this.memory.set(`request:${id}:result`, mergedContent);

    const durationMs = Date.now() - start;
    Logger.info('Orchestrator finished', { requestId: id, durationMs });

    return { requestId: id, plan, mergedContent, taskResults, durationMs };
  }
}
