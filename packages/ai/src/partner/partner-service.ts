// src/partner/partner-service.ts
import { Logger } from '../utils/logger';
import { AICore } from '../core/ai-core';
import { PlannerService } from '../planner/planner-service';
import { ExecutionService } from '../execution/execution-service';
import { CoachingService } from '../coaching/coaching-service';
import { PermissionService } from '../permissions/permission-service';
import { AIRequest, AIResponse } from '../types/ai-types';

/**
 * PartnerService – high‑level orchestrator for the AI Engineering Partner.
 * It checks permissions, creates a plan, runs each subtask, obtains the final AI response,
 * and optionally augments it with coaching advice.
 */
export class PartnerService {
  private readonly aiCore: AICore;
  private readonly planner: PlannerService;
  private readonly executor: ExecutionService;
  private readonly coach: CoachingService;
  private readonly permission: PermissionService;

  constructor() {
    this.aiCore = new AICore();
    this.planner = new PlannerService();
    this.executor = new ExecutionService();
    this.coach = new CoachingService();
    this.permission = new PermissionService();
    Logger.info('PartnerService instantiated');
  }

  /** Main entry point for handling a user request */
  async handle(request: AIRequest): Promise<AIResponse> {
    // 1. Permission validation
    if (!this.permission.isAllowed(request)) {
      throw new Error('Permission denied for this request');
    }

    // 2. Planning – decompose request into subtasks
    const plan = this.planner.createPlan(request);

    // 3. Execute each subtask sequentially (could be parallel in future)
    for (const sub of plan.subtasks) {
      await this.executor.execute(sub);
    }

    // 4. Generate final response via AI core
    const response = await this.aiCore.handle(request);

    // 5. Coaching – provide optional advice based on response
    const advice = this.coach.provideAdvice(response);
    if (advice) {
      response.content += `\n\n[Coaching] ${advice}`;
    }

    Logger.info('PartnerService completed handling request', { conversationId: request.conversationId });
    return response;
  }
}
