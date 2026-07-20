/**
 * @nexus/terminal — Task Service
 *
 * Discovers and executes configured project tasks via the TerminalService or ProcessService.
 */

import { EventEmitter } from 'events';
import { ITaskConfig, IEnvironment } from '../models';
import { TerminalService } from './terminal-service';
import { ProcessService } from './process-service';
import { EnvironmentService } from './environment-service';

export class TaskService extends EventEmitter {
  private readonly _terminalService: TerminalService;
  private readonly _processService: ProcessService;
  private readonly _envService: EnvironmentService;
  private _tasks: Map<string, ITaskConfig> = new Map();

  constructor(
    terminalService: TerminalService,
    processService: ProcessService,
    envService: EnvironmentService
  ) {
    super();
    this._terminalService = terminalService;
    this._processService = processService;
    this._envService = envService;
  }

  /**
   * Register available tasks (usually loaded from .vscode/tasks.json or package.json scripts)
   */
  public registerTasks(tasks: ITaskConfig[]): void {
    for (const t of tasks) {
      this._tasks.set(t.id, t);
    }
    this.emit('tasks:registered', tasks);
  }

  public getTasks(): ITaskConfig[] {
    return Array.from(this._tasks.values());
  }

  /**
   * Run a task by ID.
   */
  public runTask(id: string): string {
    const task = this._tasks.get(id);
    if (!task) {
      throw new Error(`Task '${id}' not found`);
    }

    const command = this._envService.expand(task.command);
    const env = { ...this._envService.getEnvironment(), ...(task.env || {}) };
    
    // Convert array of args to space-separated string for terminal, if needed
    const fullCommand = task.args && task.args.length > 0 
      ? `${command} ${task.args.join(' ')}` 
      : command;

    this.emit('task:starting', task);

    if (task.isBackground) {
      // Run seamlessly via ProcessService
      const processId = this._processService.start(command, {
        args: task.args,
        cwd: task.cwd,
        env,
        shell: true
      });
      this.emit('task:started', { task, executor: 'process', executionId: processId });
      return processId;
    } else {
      // Run visibly via TerminalService
      const terminal = this._terminalService.createSession({
        name: `Task: ${task.name}`,
        cwd: task.cwd,
        env,
      });
      // Give terminal a tiny bit of time to initialize before sending command
      setTimeout(() => {
        terminal.write(`${fullCommand}\r`);
      }, 100);
      
      this.emit('task:started', { task, executor: 'terminal', executionId: terminal.id });
      return terminal.id;
    }
  }
}
