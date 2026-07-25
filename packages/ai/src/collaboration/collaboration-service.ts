// packages/agents/src/collaboration/collaboration-service.ts
import { Logger } from '../utils/logger';
import { AgentTaskResult } from '../types/agent-types';

/**
 * CollaborationService – merges results from multiple agents, detects
 * conflicts, and produces a unified final output.
 *
 * Phase 11 prototype: simple concatenation + naive conflict detection
 * (identical descriptions in outputs flagged as conflicts).
 */
export class CollaborationService {
  constructor() {
    Logger.info('CollaborationService initialized');
  }

  /**
   * Merge multiple task results into a single content string.
   * Resolves conflicts by keeping the highest-confidence result per task.
   */
  merge(results: AgentTaskResult[]): string {
    if (!results.length) return '';

    const conflicts = this.detectConflicts(results);
    if (conflicts.length) {
      Logger.warn('Conflicts detected, resolving by confidence', { count: conflicts.length });
    }

    // Sort by confidence desc and deduplicate by taskId
    const deduped = new Map<string, AgentTaskResult>();
    [...results]
      .sort((a, b) => b.confidence - a.confidence)
      .forEach(r => { if (!deduped.has(r.taskId)) deduped.set(r.taskId, r); });

    const merged = [...deduped.values()]
      .map(r => `### ${r.agentId} (confidence: ${(r.confidence * 100).toFixed(0)}%)\n${r.content}`)
      .join('\n\n---\n\n');

    Logger.info('Results merged', { tasks: deduped.size });
    return merged;
  }

  /** Vote on the best result for a task when multiple agents worked on the same task */
  vote(results: AgentTaskResult[]): AgentTaskResult {
    if (!results.length) throw new Error('No results to vote on');
    // Simple: pick highest confidence
    return results.reduce((best, r) => r.confidence > best.confidence ? r : best);
  }

  private detectConflicts(results: AgentTaskResult[]): string[] {
    const seen = new Map<string, string>();
    const conflicts: string[] = [];
    results.forEach(r => {
      if (seen.has(r.taskId) && seen.get(r.taskId) !== r.agentId) {
        conflicts.push(r.taskId);
      }
      seen.set(r.taskId, r.agentId);
    });
    return conflicts;
  }
}
