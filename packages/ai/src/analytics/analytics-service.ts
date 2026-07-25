// packages/agents/src/analytics/analytics-service.ts
import { Logger } from '../utils/logger';
import { AgentTaskResult, AgentDefinition } from '../types/agent-types';

export interface SystemAnalytics {
  totalTasksCompleted: number;
  totalTasksFailed: number;
  averageConfidence: number;
  topPerformingAgent: string | null;
  slowestAgent: string | null;
  agentBreakdown: Array<{
    agentId: string;
    name: string;
    tasksCompleted: number;
    averageLatencyMs: number;
  }>;
}

/**
 * AnalyticsService – aggregates performance metrics across all agents
 * for the Phase 11 AI Dashboard.
 */
export class AnalyticsService {
  private readonly results: AgentTaskResult[] = [];

  constructor() {
    Logger.info('AnalyticsService initialized');
  }

  record(result: AgentTaskResult): void {
    this.results.push(result);
  }

  computeAnalytics(agents: AgentDefinition[]): SystemAnalytics {
    const totalTasksCompleted = agents.reduce((s, a) => s + a.metrics.tasksCompleted, 0);
    const totalTasksFailed = agents.reduce((s, a) => s + a.metrics.tasksFailed, 0);
    const avgConf = this.results.length
      ? this.results.reduce((s, r) => s + r.confidence, 0) / this.results.length
      : 0;

    const sorted = [...agents].sort((a, b) => a.metrics.averageLatencyMs - b.metrics.averageLatencyMs);

    return {
      totalTasksCompleted,
      totalTasksFailed,
      averageConfidence: parseFloat(avgConf.toFixed(3)),
      topPerformingAgent: sorted[0]?.id ?? null,
      slowestAgent: sorted[sorted.length - 1]?.id ?? null,
      agentBreakdown: agents.map(a => ({
        agentId: a.id,
        name: a.name,
        tasksCompleted: a.metrics.tasksCompleted,
        averageLatencyMs: a.metrics.averageLatencyMs,
      })),
    };
  }
}
