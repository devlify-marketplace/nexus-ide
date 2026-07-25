/**
 * @nexus/model-studio — Experiment Tracker
 */

export interface ExperimentRun {
  id: string;
  name: string;
  hyperparameters: Record<string, unknown>;
  metrics: Record<string, number>;
  status: 'running' | 'finished' | 'failed';
}

export class ExperimentTracker {
  private _runs = new Map<string, ExperimentRun>();

  startRun(name: string, hparams: Record<string, unknown>): ExperimentRun {
    const id = `exp-${Date.now()}`;
    const run: ExperimentRun = {
      id,
      name,
      hyperparameters: hparams,
      metrics: {},
      status: 'running',
    };
    this._runs.set(id, run);
    return run;
  }

  logMetric(runId: string, key: string, value: number): void {
    const run = this._runs.get(runId);
    if (run) run.metrics[key] = value;
  }

  finishRun(runId: string): void {
    const run = this._runs.get(runId);
    if (run) run.status = 'finished';
  }
}
