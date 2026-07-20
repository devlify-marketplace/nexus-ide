/**
 * @nexus/git — Core Models
 */

export interface RepositoryInfo {
  /** Absolute path to the repository root */
  root: string;
  /** Current branch name */
  currentBranch: string;
  /** Remote URLs keyed by remote name */
  remotes: Record<string, string>;
}

export interface BranchInfo {
  /** Full name, e.g. 'refs/heads/main' */
  name: string;
  /** Short name, e.g. 'main' */
  shortName: string;
  /** Whether this branch is the current HEAD */
  current: boolean;
}

export interface CommitInfo {
  hash: string;
  authorName: string;
  authorEmail: string;
  date: string; // ISO string
  message: string;
  /** Files changed in this commit */
  files?: string[];
}

export interface RemoteInfo {
  name: string;
  fetchUrl: string;
  pushUrl: string;
}

export interface StatusFile {
  path: string;
  /** One of: 'modified', 'added', 'deleted', 'renamed', 'untracked', 'ignored', 'conflicted' */
  status: string;
}

export interface GitStatus {
  files: StatusFile[];
}
