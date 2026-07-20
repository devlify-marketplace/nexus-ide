/**
 * @nexus/git — Commit Service
 * Handles staging, committing and log retrieval.
 */

import { GitService } from './git-service';
import { CommitInfo } from '../models/git';
import { Logger } from '../utils/logger';

export class CommitService {
  private readonly git: GitService;

  constructor(git?: GitService) {
    this.git = git ?? new GitService();
  }

  /** Stage files (default: all) */
  async stage(files: string[] = ['.']): Promise<void> {
    Logger.info('Staging files', { files });
    await this.git.stage(files);
  }

  /** Unstage files (default: all) */
  async unstage(files: string[] = ['.']): Promise<void> {
    Logger.info('Unstaging files', { files });
    await this.git.unstage(files);
  }

  /** Commit staged changes */
  async commit(message: string, options: { amend?: boolean; author?: string } = {}): Promise<string> {
    Logger.info('Committing', { message, options });
    const hash = await this.git.commit(message, options);
    Logger.info('Commit created', { hash });
    return hash;
  }

  /** Retrieve commit log */
  async log(options: { maxCount?: number; from?: string; to?: string } = {}): Promise<CommitInfo[]> {
    const logs = await this.git.getLog(options);
    Logger.info('Fetched commit log', { count: logs.length, options });
    return logs;
  }
}
