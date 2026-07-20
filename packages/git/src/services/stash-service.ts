/**
 * @nexus/git — Stash Service
 * Provides high‑level wrappers for Git stash operations.
 */

import { GitService } from './git-service';
import { Logger } from '../utils/logger';

export class StashService {
  private readonly git: GitService;

  constructor(git?: GitService) {
    this.git = git ?? new GitService();
  }

  /** Create a stash with optional message */
  async create(message?: string): Promise<string> {
    Logger.info('Creating stash', { message });
    const result = await this.git.stash(message);
    Logger.info('Stash created', { result });
    return result;
  }

  /** Apply stash at given index (default 0) */
  async apply(index = 0): Promise<void> {
    Logger.info('Applying stash', { index });
    await this.git.stashApply(index);
  }

  /** Pop stash at given index (default 0) */
  async pop(index = 0): Promise<void> {
    Logger.info('Popping stash', { index });
    await this.git.stashPop(index);
  }

  /** Delete stash at given index (default 0) */
  async drop(index = 0): Promise<void> {
    Logger.info('Dropping stash', { index });
    await this.git.stashDrop(index);
  }
}
