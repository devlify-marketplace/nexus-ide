/**
 * @nexus/git — Remote Service
 * High‑level wrapper for remote‑related Git operations.
 */

import { GitService } from './git-service';
import { RemoteInfo } from '../models/git';
import { Logger } from '../utils/logger';

export class RemoteService {
  private readonly git: GitService;

  constructor(git?: GitService) {
    this.git = git ?? new GitService();
  }

  /** List all remotes */
  async list(): Promise<RemoteInfo[]> {
    const remotes = await this.git.listRemotes();
    Logger.info('Fetched remotes', { count: remotes.length });
    return remotes;
  }

  /** Add a new remote */
  async add(name: string, url: string): Promise<void> {
    Logger.info('Adding remote', { name, url });
    await this.git.addRemote(name, url);
  }

  /** Remove an existing remote */
  async remove(name: string): Promise<void> {
    Logger.info('Removing remote', { name });
    await this.git.removeRemote(name);
  }

  /** Fetch from a remote (optional args) */
  async fetch(remote?: string, options: string[] = []): Promise<void> {
    Logger.info('Fetching remote', { remote, options });
    await this.git.fetch(remote, options);
  }

  /** Pull from a remote/branch */
  async pull(remote?: string, branch?: string, options: string[] = []): Promise<void> {
    Logger.info('Pulling', { remote, branch, options });
    await this.git.pull(remote, branch, options);
  }

  /** Push to a remote/branch */
  async push(remote?: string, branch?: string, options: string[] = []): Promise<void> {
    Logger.info('Pushing', { remote, branch, options });
    await this.git.push(remote, branch, options);
  }
}
