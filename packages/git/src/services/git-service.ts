/**
 * @nexus/git — Git Service
 *
 * High‑level facade that wraps simple‑git and provides a clean, promise‑based API for the rest of the IDE.
 * All methods return plain serializable data structures defined in the models.
 */

// @ts-ignore
import simpleGit, { SimpleGit, SimpleGitOptions, StatusResult, BranchSummary, LogResult, DiffResultText, RemoteWithRefs } from 'simple-git';
import { RepositoryInfo, BranchInfo, CommitInfo, RemoteInfo, GitStatus, StatusFile } from '../models/git';
import { randomUUID } from 'crypto';

export class GitService {
  private readonly _git: SimpleGit;
  private _repoInfo?: RepositoryInfo;

  constructor(options?: SimpleGitOptions) {
    this._git = simpleGit(options);
  }

  /** Initialize a new repository at the given directory */
  public async init(path: string): Promise<RepositoryInfo> {
    await this._git.cwd(path);
    await this._git.init();
    this._repoInfo = await this._refreshInfo();
    return this._repoInfo;
  }

  /** Clone a remote repository */
  public async clone(url: string, localPath: string): Promise<RepositoryInfo> {
    await this._git.clone(url, localPath);
    await this._git.cwd(localPath);
    this._repoInfo = await this._refreshInfo();
    return this._repoInfo;
  }

  /** Open an existing repository */
  public async open(path: string): Promise<RepositoryInfo> {
    await this._git.cwd(path);
    // Verify it is a git repo
    const isRepo = await this._git.checkIsRepo();
    if (!isRepo) throw new Error(`Path ${path} is not a Git repository`);
    this._repoInfo = await this._refreshInfo();
    return this._repoInfo;
  }

  /** Get current repository information */
  public async getRepositoryInfo(): Promise<RepositoryInfo> {
    if (!this._repoInfo) this._repoInfo = await this._refreshInfo();
    return this._repoInfo!;
  }

  public async getStatus(): Promise<GitStatus> {
    const status: StatusResult = await this._git.status();
    const files: StatusFile[] = [];
    const push = (paths: string[], statusStr: string) => paths.forEach(p => files.push({ path: p, status: statusStr }));
    push(status.modified, 'modified');
    push(status.created, 'added');
    push(status.deleted, 'deleted');
    // renamed entries have {from, to}
    const renamed = (status.renamed as Array<{ from: string; to: string }>).map((r) => r.to);
    push(renamed, 'renamed');
    push(status.not_added, 'untracked');
    push(status.ignored, 'ignored');
    push(status.conflicted, 'conflicted');
    return { files };
  }

  /** List all branches */
  public async listBranches(): Promise<BranchInfo[]> {
    const summary = await this._git.branch();
    // summary.branches is a dictionary keyed by branch name
    const branches = Object.entries(summary.branches as Record<string, any>).map(([_, b]) => ({
      name: b.name as string,
      shortName: (b.name as string).replace(/^refs\/heads\//, ''),
      current: !!b.current,
    }));
    return branches;
  }

  /** Checkout a branch (or create if create=true) */
  public async checkoutBranch(name: string, create = false): Promise<void> {
    if (create) await this._git.checkoutLocalBranch(name);
    else await this._git.checkout(name);
  }

  /** Create a new branch */
  public async createBranch(name: string): Promise<void> {
    await this._git.checkoutLocalBranch(name);
  }

  /** Delete a branch */
  public async deleteBranch(name: string, force = false): Promise<void> {
    await (this._git as any).branch([force ? '-D' : '-d', name]);
  }

  /** Rename a branch */
  public async renameBranch(oldName: string, newName: string): Promise<void> {
    await (this._git as any).branch(['-m', oldName, newName]);
  }

  /** Commit staged changes */
  public async commit(message: string, options: { amend?: boolean; author?: string } = {}): Promise<string> {
    const args = [] as string[];
    if (options.amend) args.push('--amend');
    if (options.author) args.push('--author', options.author);
    await this._git.commit(message, args);
    const log = await this._git.log({ n: 1 });
    return log.latest?.hash || '';
  }

  /** Stage files (or all) */
  public async stage(files: string[] = ['.']): Promise<void> {
    await this._git.add(files);
  }

  /** Unstage files */
  public async unstage(files: string[] = ['.']): Promise<void> {
    // simple-git reset() takes no args; use raw() to run git reset HEAD <files>
    await (this._git as any).raw(['reset', 'HEAD', '--', ...files]);
  }

  /** Get commit log */
  public async getLog(options: { maxCount?: number; from?: string; to?: string } = {}): Promise<CommitInfo[]> {
    const log: LogResult = await this._git.log(options);
    return log.all.map((c: any) => ({
      hash: c.hash,
      authorName: c.author_name,
      authorEmail: c.author_email,
      date: c.date,
      message: c.message,
    }));
  }

  /** Diff between two commits or working tree */
  public async diff(from: string, to: string = 'HEAD'): Promise<string> {
    const diffResult: string = await this._git.diff([`${from}..${to}`]);
    return diffResult;
  }

  /** Merge a branch into the current HEAD */
  public async merge(branch: string, options: string[] = []): Promise<void> {
    await this._git.merge([branch, ...options]);
  }

  /** Rebase current branch onto another */
  public async rebase(onto: string, options: string[] = []): Promise<void> {
    await this._git.rebase([onto, ...options]);
  }

  /** Stash changes */
  public async stash(message?: string): Promise<string> {
    const result = await this._git.stash(['push', '-m', message ?? randomUUID()]);
    return result;
  }

  /** Apply a stash */
  public async stashApply(index = 0): Promise<void> {
    await this._git.stash(['apply', `stash@{${index}}`]);
  }

  /** Pop a stash */
  public async stashPop(index = 0): Promise<void> {
    await this._git.stash(['pop', `stash@{${index}}`]);
  }

  /** Delete a stash */
  public async stashDrop(index = 0): Promise<void> {
    await this._git.stash(['drop', `stash@{${index}}`]);
  }

  /** Create a tag */
  public async createTag(name: string, _options: string[] = []): Promise<void> {
    await this._git.addTag(name);
  }

  /** Delete a tag */
  public async deleteTag(name: string): Promise<void> {
    await this._git.tag(['-d', name]);
  }

  /** List remotes */
  public async listRemotes(): Promise<RemoteInfo[]> {
    const remotes: RemoteWithRefs[] = await this._git.getRemotes(true);
    return remotes.map(r => ({
      name: r.name,
      fetchUrl: r.refs.fetch || '',
      pushUrl: r.refs.push || '',
    }));
  }

  /** Add a remote */
  public async addRemote(name: string, url: string): Promise<void> {
    await this._git.addRemote(name, url);
  }

  /** Remove a remote */
  public async removeRemote(name: string): Promise<void> {
    await this._git.removeRemote(name);
  }

  /** Fetch from a remote */
  public async fetch(remote?: string, options: string[] = []): Promise<void> {
    const args = remote ? [remote, ...options] : options;
    await this._git.fetch(args);
  }

  /** Pull from a remote */
  public async pull(remote?: string, branch?: string, options: string[] = []): Promise<void> {
    await this._git.pull(remote, branch, options);
  }

  /** Push to a remote */
  public async push(remote?: string, branch?: string, options: string[] = []): Promise<void> {
    await this._git.push(remote, branch, options);
  }

  /** Internal helper – refresh repository info */
  private async _refreshInfo(): Promise<RepositoryInfo> {
    const root = await this._git.revparse(['--show-toplevel']);
    const branchSummary = await this._git.branchLocal();
    const remotes = await this.listRemotes();
    return {
      root,
      currentBranch: branchSummary.current,
      remotes: remotes.reduce((acc, r) => ({ ...acc, [r.name]: r.fetchUrl }), {}),
    };
  }
}
