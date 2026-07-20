/**
 * @nexus/git — Repository Service
 * Wraps GitService to expose repository‑level operations.
 */

import { GitService } from '../services/git-service';
import { RepositoryInfo, GitStatus } from '../models/git';
import { Logger } from '../utils/logger';

export class RepositoryService {
  private readonly git: GitService;

  constructor(git?: GitService) {
    this.git = git ?? new GitService();
  }

  /** Initialize a new repository at `path` */
  async init(path: string): Promise<RepositoryInfo> {
    try {
      const info = await this.git.init(path);
      Logger.info('Repository initialized', { path, info });
      return info;
    } catch (e) {
      Logger.error('Failed to init repository', e);
      throw e;
    }
  }

  /** Clone a remote repository */
  async clone(url: string, localPath: string): Promise<RepositoryInfo> {
    try {
      const info = await this.git.clone(url, localPath);
      Logger.info('Repository cloned', { url, localPath, info });
      return info;
    } catch (e) {
      Logger.error('Failed to clone repository', e);
      throw e;
    }
  }

  /** Open an existing repository */
  async open(path: string): Promise<RepositoryInfo> {
    try {
      const info = await this.git.open(path);
      Logger.info('Repository opened', { path, info });
      return info;
    } catch (e) {
      Logger.error('Failed to open repository', e);
      throw e;
    }
  }

  /** Get repository information */
  async getInfo(): Promise<RepositoryInfo> {
    return this.git.getRepositoryInfo();
  }

  /** Get current status */
  async getStatus(): Promise<GitStatus> {
    return this.git.getStatus();
  }
}
