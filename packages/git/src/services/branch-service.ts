/**
 * @nexus/git — Branch Service
 * Provides high‑level branch operations that delegate to GitService.
 */

import { GitService } from './git-service';
import { BranchInfo } from '../models/git';
import { Logger } from '../utils/logger';

export class BranchService {
  private readonly git: GitService;

  constructor(git?: GitService) {
    this.git = git ?? new GitService();
  }

  /** List all branches */
  async list(): Promise<BranchInfo[]> {
    const branches = await this.git.listBranches();
    Logger.info('Fetched branches', { count: branches.length });
    return branches;
  }

  /** Create a new branch */
  async create(name: string): Promise<void> {
    Logger.info('Creating branch', { name });
    await this.git.createBranch(name);
  }

  /** Delete a branch */
  async delete(name: string, force = false): Promise<void> {
    Logger.info('Deleting branch', { name, force });
    await this.git.deleteBranch(name, force);
  }

  /** Rename an existing branch */
  async rename(oldName: string, newName: string): Promise<void> {
    Logger.info('Renaming branch', { oldName, newName });
    await this.git.renameBranch(oldName, newName);
  }

  /** Checkout a branch (optionally create it) */
  async checkout(name: string, create = false): Promise<void> {
    Logger.info('Checkout branch', { name, create });
    await this.git.checkoutBranch(name, create);
  }
}
