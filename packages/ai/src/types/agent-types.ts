// packages/agents/src/types/agent-types.ts

/**
 * Core types for the Phase 11 Multi-Agent AI Engineering System.
 */

export type AgentRole =
  | 'architect'
  | 'frontend'
  | 'backend'
  | 'mobile'
  | 'database'
  | 'devops'
  | 'security'
  | 'testing'
  | 'documentation'
  | 'ai'
  | 'cloud'
  | 'performance'
  | 'accessibility'
  | 'api'
  | 'ux'
  | 'research'
  | 'reviewer'
  | 'planner'
  | 'release';

export type AgentStatus = 'idle' | 'running' | 'paused' | 'error' | 'disabled';

export interface AgentCapability {
  /** Machine-readable capability key */
  key: string;
  /** Human-readable description */
  description: string;
}

export interface AgentMetrics {
  tasksCompleted: number;
  tasksFailed: number;
  averageLatencyMs: number;
  lastActiveAt?: Date;
}

export interface AgentDefinition {
  id: string;
  name: string;
  role: AgentRole;
  description: string;
  skills: string[];
  capabilities: AgentCapability[];
  supportedLanguages: string[];
  tools: string[];
  priority: number;        // 1 (highest) – 10 (lowest)
  costPerToken?: number;
  enabled: boolean;
  metrics: AgentMetrics;
}

export interface AgentMessage {
  id: string;
  fromAgentId: string;
  toAgentId: string;
  content: string;
  timestamp: Date;
  type: 'request' | 'response' | 'broadcast' | 'review' | 'conflict';
}

export interface AgentTaskResult {
  agentId: string;
  taskId: string;
  content: string;
  confidence: number;   // 0–1
  completedAt: Date;
  metadata?: Record<string, unknown>;
}

export interface OrchestratorPlan {
  requestId: string;
  userPrompt: string;
  tasks: OrchestratedTask[];
  createdAt: Date;
}

export interface OrchestratedTask {
  id: string;
  description: string;
  assignedAgentId: string;
  dependsOn: string[];   // task IDs
  status: 'pending' | 'running' | 'done' | 'failed';
  result?: AgentTaskResult;
}
