/**
 * @nexus/ai — Planner Service
 * Breaks a user request into an ordered list of subtasks.
 * For now this is a simple deterministic planner that creates a single subtask
 * containing the original request. Future implementation will add NLP‑based
 * decomposition, dependency graph generation, and duration estimation.
 */
import { Logger } from '../utils/logger';
import { AIRequest } from '../types/ai-types';
import { Plan, Subtask } from '../types/plan-types';

export class PlannerService {
  constructor() {
    Logger.info('PlannerService initialized');
  }

  /** Create a plan for the given request */
  createPlan(request: AIRequest): Plan {
    // Very basic plan: a single subtask that mirrors the request prompt.
    const sub: Subtask = {
      id: `sub-${Date.now()}`,
      description: request.prompt,
      // In a real system we would attach target files, estimated duration, etc.
    };
    const plan: Plan = {
      requestId: request.conversationId ?? `req-${Date.now()}`,
      createdAt: new Date(),
      subtasks: [sub]
    };
    Logger.info('Plan created', { planId: plan.requestId, subtasks: plan.subtasks.length });
    return plan;
  }
}
