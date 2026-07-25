/**
 * @nexus/devops — CI/CD Manager
 */

export type CiProvider = 'GitHubActions' | 'GitLabCI' | 'Jenkins' | 'AzurePipelines' | 'CircleCI';

export interface PipelineRun {
  id: string;
  provider: CiProvider;
  branch: string;
  status: 'success' | 'failed' | 'running';
  durationMs: number;
}

export class CiCdManager {
  private _runs: PipelineRun[] = [];

  triggerPipeline(provider: CiProvider, branch: string): PipelineRun {
    const run: PipelineRun = {
      id: `pipe-${Date.now()}`,
      provider,
      branch,
      status: 'running',
      durationMs: 0,
    };
    this._runs.push(run);
    return run;
  }

  completePipeline(id: string, status: 'success' | 'failed', durationMs: number): void {
    const r = this._runs.find(x => x.id === id);
    if (r) {
      r.status = status;
      r.durationMs = durationMs;
    }
  }

  getPipelineHistory(): PipelineRun[] {
    return [...this._runs];
  }
}
