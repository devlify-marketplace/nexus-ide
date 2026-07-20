// src/execution/execution-service.ts
import { Logger } from '../utils/logger';
import { ToolService } from '../tools/tool-service';
import { Subtask } from '../types/plan-types';

/**
 * ExecutionService – executes individual subtasks using the ToolService.
 * For this prototype we simply forward the subtask description as a generic
 * "runCommand" tool call. A real implementation would parse the description
 * and schedule appropriate tool executions.
 */
export class ExecutionService {
  private readonly tools: ToolService;

  constructor() {
    this.tools = new ToolService();
    Logger.info('ExecutionService initialized');
  }

  async execute(subtask: Subtask): Promise<void> {
    Logger.info('Executing subtask', { id: subtask.id, description: subtask.description });
    // Very naive mapping: if description starts with "run " treat the rest as a command.
    const match = subtask.description.match(/^run\s+(.+)/i);
    if (match) {
      const command = match[1];
      await this.tools.execute('runCommand', { command });
    } else {
      // For now we just log that no concrete tool was matched.
      Logger.warn('No executable tool matched for subtask', { description: subtask.description });
    }
  }
}
