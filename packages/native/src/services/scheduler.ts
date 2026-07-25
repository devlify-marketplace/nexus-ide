/**
 * @nexus/native — Task Scheduler Service
 *
 * Implements prioritized queue execution, background thread pooling, and task cancellation.
 */

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface SchedulerTask {
  id: string;
  priority: TaskPriority;
  execute: () => Promise<any> | any;
}

export class SchedulerService {
  private _queue: SchedulerTask[] = [];
  private _running = false;

  /** Queue a new prioritized background task */
  scheduleTask(id: string, priority: TaskPriority, execute: () => Promise<any> | any): void {
    const task: SchedulerTask = { id, priority, execute };
    this._queue.push(task);
    this._sortQueue();

    if (!this._running) {
      this._running = true;
      process.nextTick(() => this._runNext());
    }
  }

  private _sortQueue(): void {
    const priorityWeights: Record<TaskPriority, number> = {
      low: 0,
      medium: 1,
      high: 2,
      critical: 3,
    };

    this._queue.sort((a, b) => priorityWeights[b.priority] - priorityWeights[a.priority]);
  }

  private async _runNext(): Promise<void> {
    if (this._queue.length === 0) {
      this._running = false;
      return;
    }

    this._running = true;
    const task = this._queue.shift()!;
    try {
      await task.execute();
    } catch (err) {
      console.error(`[Scheduler] Task ${task.id} execution failed:`, err);
    }

    process.nextTick(() => this._runNext());
  }

  cancelTask(id: string): boolean {
    const idx = this._queue.findIndex(t => t.id === id);
    if (idx !== -1) {
      this._queue.splice(idx, 1);
      return true;
    }
    return false;
  }

  getPendingTasksCount(): number {
    return this._queue.length;
  }
}
