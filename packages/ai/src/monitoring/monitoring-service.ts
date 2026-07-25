// packages/agents/src/monitoring/monitoring-service.ts
import { EventEmitter } from 'events';
import { Logger } from '../utils/logger';
import { AgentDefinition, AgentTaskResult, OrchestratedTask } from '../types/agent-types';

export interface AgentHealthSnapshot {
  agentId: string;
  name: string;
  enabled: boolean;
  tasksCompleted: number;
  tasksFailed: number;
  averageLatencyMs: number;
  lastActiveAt?: Date;
}

/**
 * MonitoringService – tracks agent activity, health, and task progress.
 * Emits events that can drive the Phase 11 AI Dashboard.
 */
export class MonitoringService extends EventEmitter {
  private readonly taskLog: Array<{ task: OrchestratedTask; result?: AgentTaskResult }> = [];

  constructor() {
    super();
    Logger.info('MonitoringService initialized');
  }

  /** Record a task starting */
  recordTaskStart(task: OrchestratedTask): void {
    this.taskLog.push({ task });
    this.emit('task:started', task);
    Logger.debug('Task started', { taskId: task.id, agentId: task.assignedAgentId });
  }

  /** Record a task completing */
  recordTaskComplete(task: OrchestratedTask, result: AgentTaskResult): void {
    const entry = this.taskLog.find(e => e.task.id === task.id);
    if (entry) entry.result = result;
    this.emit('task:completed', { task, result });
    Logger.debug('Task completed', { taskId: task.id });
  }

  /** Record a task failing */
  recordTaskFailure(task: OrchestratedTask, error: Error): void {
    const entry = this.taskLog.find(e => e.task.id === task.id);
    if (entry) task.status = 'failed';
    this.emit('task:failed', { task, error });
    Logger.error('Task failed', { taskId: task.id, error: error.message });
  }

  /** Build a health snapshot for the dashboard */
  getHealthSnapshot(agents: AgentDefinition[]): AgentHealthSnapshot[] {
    return agents.map(a => ({
      agentId: a.id,
      name: a.name,
      enabled: a.enabled,
      tasksCompleted: a.metrics.tasksCompleted,
      tasksFailed: a.metrics.tasksFailed,
      averageLatencyMs: a.metrics.averageLatencyMs,
      lastActiveAt: a.metrics.lastActiveAt,
    }));
  }

  /** Get all recorded task log entries */
  getTaskLog() {
    return [...this.taskLog];
  }

  /** Start monitoring an array of pending promises (fires events on settle) */
  startMonitoring(promises: Promise<AgentTaskResult>[]): void {
    promises.forEach(p => {
      p.then(result => this.emit('task:settled', result))
        .catch(err => Logger.error('Task promise rejected', err));
    });
  }
}
