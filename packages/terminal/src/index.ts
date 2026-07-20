/**
 * @nexus/terminal — Public API
 */

export * from './models';
export * from './services/environment-service';
export * from './services/shell-service';
export * from './services/process-service';
export * from './services/terminal-service';
export * from './services/task-service';
export * from './sessions/terminal-session';

import { EnvironmentService } from './services/environment-service';
import { ShellService } from './services/shell-service';
import { ProcessService } from './services/process-service';
import { TerminalService } from './services/terminal-service';
import { TaskService } from './services/task-service';

/**
 * TerminalEngine Facade
 * 
 * Provides a single unified entrypoint for initializing and interacting 
 * with the terminal subsystem.
 */
export class TerminalEngine {
  public readonly environment: EnvironmentService;
  public readonly shell: ShellService;
  public readonly process: ProcessService;
  public readonly terminal: TerminalService;
  public readonly task: TaskService;

  constructor() {
    this.environment = new EnvironmentService();
    this.shell = new ShellService();
    this.process = new ProcessService();
    this.terminal = new TerminalService(this.shell, this.environment);
    this.task = new TaskService(this.terminal, this.process, this.environment);
  }

  /**
   * Gracefully dispose all running terminals, processes, and event listeners.
   */
  public dispose(): void {
    this.terminal.dispose();
    this.process.dispose();
  }
}
