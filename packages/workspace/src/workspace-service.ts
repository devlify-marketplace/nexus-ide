/**
 * @nexus/workspace — Workspace Service (Phase 3)
 *
 * Central orchestrator that composes all Phase 3 sub-services:
 * WorkspaceManager, FileService, FileTreeService, FileWatcherService,
 * IndexingService, SessionService, SearchService, and SecurityService.
 *
 * This is the single entry point consumers import from "@nexus/workspace".
 */

import * as path from 'path';
import { TypedEventEmitter, generateId } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';

import { WorkspaceManager } from './workspace-manager';
import { FileService } from './file-service';
import { FileTreeService } from './file-tree';
import { FileWatcherService } from './file-watcher';
import { IndexingService } from './indexing-service';
import { SessionService } from './session-service';
import { SearchService } from './search-service';
import { SecurityService } from './security-service';

import type {
  IWorkspaceMeta,
  IWorkspaceSettings,
  IWorkspaceFolder,
  IWorkspaceState,
  IFileEntry,
  IFileTreeNode,
  IIndexStats,
  ISessionState,
  ISearchQuery,
  ISearchResult,
} from './types';

// ─── Events ───────────────────────────────────────────────────────────────────

type WorkspaceServiceEvents = {
  'workspace:opened':   IWorkspaceMeta;
  'workspace:closed':   string;
  'workspace:created':  IWorkspaceMeta;
  'tree:updated':       IFileTreeNode[];
  'index:progress':     IIndexStats;
  'index:complete':     IIndexStats;
  'fs:change':          string;
  'fs:add':             string;
  'fs:unlink':          string;
  'session:restored':   ISessionState;
  'folder:opened':      IWorkspaceFolder;
  'folder:closed':      string;
};

// ─── Workspace Service ────────────────────────────────────────────────────────

export class WorkspaceService
  extends TypedEventEmitter<WorkspaceServiceEvents>
  implements IDisposable
{
  private readonly _log: ILogger;

  // Sub-services (public so callers can access them directly when needed)
  public readonly manager:   WorkspaceManager;
  public readonly files:     FileService;
  public readonly tree:      FileTreeService;
  public readonly watcher:   FileWatcherService;
  public readonly index:     IndexingService;
  public readonly session:   SessionService;
  public readonly search:    SearchService;
  public readonly security:  SecurityService;

  private _activeWorkspace: IWorkspaceMeta | null = null;

  private _legacyFolders: IWorkspaceFolder[] = [];
  private _legacyActive: IWorkspaceFolder | undefined;
  private _legacyRecent: string[] = [];

  constructor() {
    super();
    this._log = Logger.create('WorkspaceService');

    this.manager  = new WorkspaceManager();
    this.files    = new FileService();
    this.tree     = new FileTreeService();
    this.watcher  = new FileWatcherService();
    this.index    = new IndexingService();
    this.session  = new SessionService();
    this.search   = new SearchService();
    this.security = new SecurityService();

    this._wireEvents();
  }

  // ─── Lifecycle ─────────────────────────────────────────────────────────

  public async initialize(): Promise<void> {
    this._log.info('WorkspaceService initializing...');
    await this.manager.initialize();
    await this.security.initialize();
    const session = await this.session.initialize();

    // Bind live index to search
    this.search.bindIndex(() => this.index.getAll());

    // Auto-restore last workspace
    if (session.rootPaths.length > 0) {
      await this._openRoots(session.rootPaths, session.workspaceId);
      this._log.info('Session restored', { rootPaths: session.rootPaths });
      this.emit('session:restored', session);
    }

    this._log.info('WorkspaceService ready');
  }

  // ─── Open / Close Workspace ────────────────────────────────────────────

  public async openWorkspace(rootPathOrId: string): Promise<IWorkspaceMeta | null> {
    const meta = await this.manager.open(rootPathOrId);
    if (!meta) return null;

    this._activeWorkspace = meta;
    await this._openRoots(meta.rootPaths, meta.id);
    await this.session.setWorkspace(meta.id, meta.rootPaths);

    this._log.info('Workspace opened', { name: meta.name });
    this.emit('workspace:opened', meta);
    return meta;
  }

  public async createWorkspace(rootPath: string, name?: string): Promise<IWorkspaceMeta> {
    const meta = await this.manager.create([rootPath], name);
    this._activeWorkspace = meta;
    await this._openRoots([rootPath], meta.id);
    await this.session.setWorkspace(meta.id, [rootPath]);

    this.emit('workspace:created', meta);
    return meta;
  }

  public async closeWorkspace(): Promise<void> {
    if (!this._activeWorkspace) return;
    const id = this._activeWorkspace.id;
    await this.manager.close(id);
    await this.watcher.dispose();
    this.tree.dispose();
    this.index.clear();
    this._activeWorkspace = null;
    this.emit('workspace:closed', id);
  }

  private async _openRoots(rootPaths: string[], _workspaceId?: string): Promise<void> {
    for (const rootPath of rootPaths) {
      // Build file tree
      await this.tree.buildTree(rootPath, 2);

      // Start file watcher
      await this.watcher.watch(rootPath);

      // Start background indexing
      void this.index.indexRoot(rootPath);
    }
  }

  // ─── Getters ───────────────────────────────────────────────────────────

  public getActiveWorkspace(): IWorkspaceMeta | null {
    return this._activeWorkspace;
  }

  public getRecentWorkspaces(limit = 10): IWorkspaceMeta[] {
    return this.manager.getRecent(limit);
  }

  public getFavoriteWorkspaces(): IWorkspaceMeta[] {
    return this.manager.getFavorites();
  }

  // ─── File Operations (convenience) ────────────────────────────────────

  public async listDirectory(absolutePath: string): Promise<IFileEntry[]> {
    return this.files.listDirectory(absolutePath);
  }

  public async readFile(absolutePath: string): Promise<string> {
    return this.files.readFile(absolutePath);
  }

  public async writeFile(absolutePath: string, content: string): Promise<void> {
    return this.files.writeFile(absolutePath, content);
  }

  // ─── Recent Files ──────────────────────────────────────────────────────

  public async trackFile(uri: string): Promise<void> {
    await this.session.trackRecentFile(uri);
  }

  public getRecentFiles(): string[] {
    return this.session.getSession().recentFiles;
  }

  public getPinnedFiles(): string[] {
    return this.session.getSession().pinnedFiles;
  }

  // ─── Search ────────────────────────────────────────────────────────────

  public async searchFiles(query: ISearchQuery): Promise<ISearchResult> {
    return this.search.searchFiles(query);
  }

  // ─── Settings ──────────────────────────────────────────────────────────

  public async updateWorkspaceSettings(
    settings: Partial<IWorkspaceSettings>
  ): Promise<void> {
    if (this._activeWorkspace) {
      await this.manager.updateSettings(this._activeWorkspace.id, settings);
    }
  }

  // ─── Event Wiring ──────────────────────────────────────────────────────

  private _wireEvents(): void {
    // Tree updates → forward
    this.tree.on('tree:updated', (nodes) => this.emit('tree:updated', nodes));

    // File watcher → update tree + index
    this.watcher.on('fs:add', (evt) => {
      this.emit('fs:add', evt.uri);
      void this.tree.refreshNode(
        this.files.pathToUri(path.dirname(this.files.uriToPath(evt.uri)))
      );
    });
    this.watcher.on('fs:unlink', (evt) => {
      this.emit('fs:unlink', evt.uri);
      this.index.removeEntry(evt.uri);
      void this.tree.refreshNode(
        this.files.pathToUri(path.dirname(this.files.uriToPath(evt.uri)))
      );
    });
    this.watcher.on('fs:change', (evt) => {
      this.emit('fs:change', evt.uri);
    });

    // Indexing → forward
    this.index.on('index:progress', (stats) => this.emit('index:progress', stats));
    this.index.on('index:complete', (stats) => this.emit('index:complete', stats));
  }

  // ─── Dispose ───────────────────────────────────────────────────────────

  public dispose(): void {
    void this.watcher.dispose();
    this.tree.dispose();
    this.index.dispose();
    this.search.dispose();
    this.manager.dispose();
    this.files.dispose();
    this.removeAllListeners();
    this._log.info('WorkspaceService disposed');
  }

  // ─── Phase 1 Compatibility Shim ────────────────────────────────────────
  // These synchronous methods preserve backward-compatibility with the
  // existing workspace-service.test.ts suite.

  /** @deprecated Use openWorkspace() instead. */
  public openFolder(absolutePath: string, name?: string): IWorkspaceFolder {
    const existing = this._legacyFolders.find(f => f.path === absolutePath);
    if (existing) {
      this._log.warn('Folder already open', { path: absolutePath });
      return existing;
    }
    const folder: IWorkspaceFolder = {
      path: absolutePath,
      name: name ?? absolutePath.split('/').pop() ?? absolutePath,
      uri: `file://${absolutePath}`,
      trusted: false,
    };
    this._legacyFolders = [...this._legacyFolders, folder];
    this._legacyActive = this._legacyActive ?? folder;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (this as any).emit('folder:opened', folder);
    return folder;
  }

  /** @deprecated Use closeWorkspace() instead. */
  public closeFolder(folderPath: string): void {
    const prev = this._legacyFolders;
    this._legacyFolders = prev.filter(f => f.path !== folderPath);
    if (this._legacyActive?.path === folderPath) {
      this._legacyActive = this._legacyFolders[0];
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (this as any).emit('folder:closed', folderPath);
  }

  /** @deprecated Use session.trackRecentFile() instead. */
  public trackRecentFile(uri: string, maxRecent = 50): void {
    this._legacyRecent = [uri, ...this._legacyRecent.filter(u => u !== uri)].slice(0, maxRecent);
  }

  /** @deprecated Use index/session instead. */
  public getState(): { folders: IWorkspaceFolder[]; activeFolder?: IWorkspaceFolder; recentFiles: string[] } {
    return {
      folders: [...this._legacyFolders],
      activeFolder: this._legacyActive,
      recentFiles: [...this._legacyRecent],
    };
  }

  /** @deprecated Use getActiveWorkspace() instead. */
  public getActiveFolder(): IWorkspaceFolder | undefined {
    return this._legacyActive;
  }
}
