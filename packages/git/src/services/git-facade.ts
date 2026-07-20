/**
 * @nexus/git — Facade Service
 * Provides a single entry point aggregating all high‑level Git services.
 */

import { RepositoryService } from './repository-service';
import { BranchService } from './branch-service';
import { CommitService } from './commit-service';
import { StashService } from './stash-service';
import { RemoteService } from './remote-service';
import { TagService } from './tag-service';
import { AuthService } from './auth-service';
import { Logger } from '../utils/logger';

export class GitFacade {
  public readonly repository: RepositoryService;
  public readonly branch: BranchService;
  public readonly commit: CommitService;
  public readonly stash: StashService;
  public readonly remote: RemoteService;
  public readonly tag: TagService;
  public readonly auth: AuthService;

  constructor() {
    // All services share a single underlying GitService instance for efficiency.
    const repoService = new RepositoryService();
    this.repository = repoService;
    this.branch = new BranchService(repoService['git']);
    this.commit = new CommitService(repoService['git']);
    this.stash = new StashService(repoService['git']);
    this.remote = new RemoteService(repoService['git']);
    this.tag = new TagService(repoService['git']);
    this.auth = new AuthService();
    Logger.info('GitFacade initialized');
  }
}
