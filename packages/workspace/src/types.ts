/**
 * @nexus/workspace — Phase 3 Type Definitions
 *
 * Comprehensive types for the workspace engine, file system,
 * indexing, session management, search, and security layers.
 */

// ─── File System ──────────────────────────────────────────────────────────────

export type FileType = 'file' | 'directory' | 'symlink' | 'unknown';

export interface IFileStat {
  uri: string;
  name: string;
  type: FileType;
  size: number;
  mtime: number;
  ctime: number;
  readonly: boolean;
  hidden: boolean;
  extension: string;
  permissions?: string;
}

export interface IFileEntry extends IFileStat {
  children?: IFileEntry[];
  depth: number;
  isExpanded?: boolean;
  isSelected?: boolean;
  parentUri?: string;
}

export interface IFileOperation {
  type: 'create' | 'delete' | 'rename' | 'move' | 'copy';
  sourceUri: string;
  targetUri?: string;
  timestamp: number;
}

// ─── Workspace ────────────────────────────────────────────────────────────────

export interface IWorkspaceFolder {
  path: string;
  name: string;
  uri: string;
  trusted: boolean;
}

export interface IWorkspaceMeta {
  id: string;
  name: string;
  rootPaths: string[];
  createdAt: number;
  lastOpenedAt: number;
  isFavorite: boolean;
  profile: string;
  settings: IWorkspaceSettings;
}

export interface IWorkspaceSettings {
  theme?: string;
  language?: string;
  tabSize?: number;
  fontFamily?: string;
  fontSize?: number;
  showHiddenFiles?: boolean;
  excludePatterns?: string[];
  envVars?: Record<string, string>;
  buildCommand?: string;
  customData?: Record<string, unknown>;
}

export interface IWorkspaceState {
  folders: IWorkspaceFolder[];
  activeFolder?: IWorkspaceFolder;
  recentFiles: string[];
  pinnedFiles: string[];
  openTabs: string[];
  trusted: boolean;
}

// ─── File Tree ────────────────────────────────────────────────────────────────

export interface IFileTreeNode {
  uri: string;
  name: string;
  type: FileType;
  depth: number;
  children: IFileTreeNode[];
  isExpanded: boolean;
  isSelected: boolean;
  isCut: boolean;
  size: number;
  mtime: number;
  extension: string;
  hidden: boolean;
  parentUri?: string;
}

export type FileTreeMap = Map<string, IFileTreeNode>;

// ─── File Watcher ─────────────────────────────────────────────────────────────

export type FileWatchEventType = 'add' | 'addDir' | 'change' | 'unlink' | 'unlinkDir';

export interface IFileWatchEvent {
  type: FileWatchEventType;
  uri: string;
  timestamp: number;
}

// ─── Indexing ─────────────────────────────────────────────────────────────────

export interface IFileIndexEntry {
  uri: string;
  name: string;
  extension: string;
  size: number;
  mtime: number;
  ctime: number;
  type: FileType;
  relativePath: string;
  depth: number;
}

export interface IIndexStats {
  totalFiles: number;
  totalDirs: number;
  totalSize: number;
  indexedAt: number;
  durationMs: number;
  status: 'idle' | 'indexing' | 'complete' | 'error';
  progress: number; // 0-100
}

// ─── Session ──────────────────────────────────────────────────────────────────

export interface ISessionState {
  workspaceId?: string;
  rootPaths: string[];
  openTabs: string[];
  activeTab?: string;
  sidebarVisible: boolean;
  sidebarWidth: number;
  bottomPanelVisible: boolean;
  bottomPanelHeight: number;
  activePanel?: string;
  recentFiles: string[];
  pinnedFiles: string[];
  scrollPositions: Record<string, number>;
  expandedDirs: string[];
  timestamp: number;
}

// ─── Search ───────────────────────────────────────────────────────────────────

export interface ISearchQuery {
  text: string;
  isRegex?: boolean;
  caseSensitive?: boolean;
  wholeWord?: boolean;
  includePattern?: string;
  excludePattern?: string;
  maxResults?: number;
}

export interface ISearchMatch {
  uri: string;
  line: number;
  column: number;
  text: string;
  preview: string;
}

export interface ISearchResult {
  query: ISearchQuery;
  matches: ISearchMatch[];
  totalFiles: number;
  elapsedMs: number;
}

// ─── Security ─────────────────────────────────────────────────────────────────

export type TrustLevel = 'trusted' | 'restricted' | 'untrusted';

export interface IWorkspaceTrust {
  path: string;
  trustLevel: TrustLevel;
  grantedAt?: number;
  grantedBy?: string;
}
