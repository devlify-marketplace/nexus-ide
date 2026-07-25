declare module 'simple-git' {
  export interface SimpleGitOptions {
    baseDir?: string;
    binary?: string;
    maxConcurrentProcesses?: number;
    trimmed?: boolean;
  }

  export interface StatusResult {
    not_added: string[];
    conflicted: string[];
    created: string[];
    deleted: string[];
    modified: string[];
    renamed: Array<{ from: string; to: string }>;
    staged: string[];
    files: any[];
    ignored: string[];
  }

  export interface BranchSummary {
    all: string[];
    branches: Record<string, { name: string; current: boolean }>; // simplified
    detached: boolean;
    current: string;
  }

  export interface LogResult {
    all: Array<{ hash: string; author_name: string; author_email: string; date: string; message: string }>;
    total: number;
    latest?: { hash: string };
  }

  export interface DiffResultText extends String {}

  export interface RemoteWithRefs {
    name: string;
    refs: { fetch?: string; push?: string };
  }

  export interface SimpleGit {
    cwd(path: string): SimpleGit;
    init(): Promise<void>;
    clone(url: string, localPath: string): Promise<void>;
    checkIsRepo(): Promise<boolean>;
    status(): Promise<StatusResult>;
    branch(args?: string[]): Promise<BranchSummary>;
    branchLocal(): Promise<BranchSummary>;
    checkout(name: string): Promise<void>;
    checkoutLocalBranch(name: string): Promise<void>;
    add(files: string[]): Promise<void>;
    commit(message: string, args?: string[]): Promise<void>;
    log(options?: any): Promise<LogResult>;
    diff(args: string[]): Promise<string>;
    merge(args: string[]): Promise<void>;
    rebase(args: string[]): Promise<void>;
    stash(args: string[]): Promise<string>;
    addTag(name: string): Promise<void>;
    tag(args: string[]): Promise<void>;
    getRemotes(verbose?: boolean): Promise<RemoteWithRefs[]>;
    addRemote(name: string, url: string): Promise<void>;
    removeRemote(name: string): Promise<void>;
    fetch(args: string[]): Promise<void>;
    pull(remote?: string, branch?: string, options?: string[]): Promise<void>;
    push(remote?: string, branch?: string, options?: string[]): Promise<void>;
    revparse(args: string[]): Promise<string>;
    raw(args: string[]): Promise<string>;
  }

  const simpleGit: (options?: SimpleGitOptions) => SimpleGit;
  export default simpleGit;
}
