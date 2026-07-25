/**
 * @nexus/runtime — Runtime Kernel & Task Scheduler
 */

export interface TaskDescriptor {
  id: string;
  name: string;
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL' | 'LOW';
  execute: () => Promise<any> | any;
}

export class RuntimeKernel {
  private _taskQueue: TaskDescriptor[] = [];
  private _runningTasksCount = 0;

  scheduleTask(name: string, priority: TaskDescriptor['priority'], fn: () => any): string {
    const id = `task-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    this._taskQueue.push({ id, name, priority, execute: fn });
    return id;
  }

  async executeNextTask(): Promise<any> {
    const task = this._taskQueue.shift();
    if (!task) return null;
    this._runningTasksCount++;
    try {
      const res = await task.execute();
      return res;
    } finally {
      this._runningTasksCount--;
    }
  }

  getPendingTaskCount(): number {
    return this._taskQueue.length;
  }
}
