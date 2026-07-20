/**
 * @nexus/workspace — Public API
 *
 * Re-exports everything consumers need from the workspace package.
 */

// ─── Types ────────────────────────────────────────────────────────────────────
export type {
  FileType,
  IFileStat,
  IFileEntry,
  IFileOperation,
  IWorkspaceFolder,
  IWorkspaceMeta,
  IWorkspaceSettings,
  IWorkspaceState,
  IFileTreeNode,
  FileTreeMap,
  IFileWatchEvent,
  FileWatchEventType,
  IFileIndexEntry,
  IIndexStats,
  ISessionState,
  ISearchQuery,
  ISearchResult,
  ISearchMatch,
  IWorkspaceTrust,
  TrustLevel,
} from './types';

// ─── Services ─────────────────────────────────────────────────────────────────
export { WorkspaceService }   from './workspace-service';
export { WorkspaceManager }   from './workspace-manager';
export { FileService }         from './file-service';
export { FileTreeService }     from './file-tree';
export { FileWatcherService }  from './file-watcher';
export { IndexingService }     from './indexing-service';
export { SessionService }      from './session-service';
export { SearchService }       from './search-service';
export { SecurityService }     from './security-service';
