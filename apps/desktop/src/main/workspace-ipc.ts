/**
 * Nexus IDE — Workspace IPC Handlers (Main Process)
 *
 * Registers all workspace-related IPC channels between the renderer
 * (via preload) and the Node.js/Electron main process.
 *
 * Channel naming: 'workspace:<action>'
 * All heavy I/O (fs, indexing) runs here in the main process.
 */

import { ipcMain, dialog, shell } from 'electron';
import type { BrowserWindow } from 'electron';
import { WorkspaceService } from '@nexus/workspace';
import { Logger } from '@nexus/services';

const log = Logger.create('WorkspaceIPC');

// ─── IPC Channel Names ────────────────────────────────────────────────────────

export const WS_CHANNELS = {
  // Workspace lifecycle
  OPEN:            'workspace:open',
  CREATE:          'workspace:create',
  CLOSE:           'workspace:close',
  DELETE:          'workspace:delete',
  RENAME:          'workspace:rename',
  GET_RECENT:      'workspace:getRecent',
  GET_FAVORITES:   'workspace:getFavorites',
  GET_ACTIVE:      'workspace:getActive',
  SET_FAVORITE:    'workspace:setFavorite',
  UPDATE_SETTINGS: 'workspace:updateSettings',
  PICK_FOLDER:     'workspace:pickFolder',

  // File operations
  FS_LIST:         'fs:list',
  FS_READ:         'fs:read',
  FS_WRITE:        'fs:write',
  FS_CREATE_FILE:  'fs:createFile',
  FS_CREATE_DIR:   'fs:createDir',
  FS_DELETE:       'fs:delete',
  FS_RENAME:       'fs:rename',
  FS_MOVE:         'fs:move',
  FS_COPY:         'fs:copy',
  FS_DUPLICATE:    'fs:duplicate',
  FS_STAT:         'fs:stat',

  // File tree
  TREE_GET:        'tree:get',
  TREE_EXPAND:     'tree:expand',
  TREE_COLLAPSE:   'tree:collapse',
  TREE_REFRESH:    'tree:refresh',
  TREE_SET_HIDDEN: 'tree:setHidden',

  // Search
  SEARCH_FILES:    'search:files',
  SEARCH_FOLDERS:  'search:folders',

  // Index
  INDEX_STATS:     'index:stats',
  INDEX_SEARCH:    'index:search',

  // Session
  SESSION_GET:     'session:get',
  SESSION_ADD_TAB: 'session:addTab',
  SESSION_REM_TAB: 'session:removeTab',
  SESSION_SET_TAB: 'session:setActiveTab',
  SESSION_PIN:     'session:pinFile',
  SESSION_UNPIN:   'session:unpinFile',
  SESSION_LAYOUT:  'session:layout',
  SESSION_SCROLL:  'session:scroll',
  SESSION_DIRS:    'session:expandedDirs',

  // Security
  TRUST_GRANT:     'security:trust',
  TRUST_REVOKE:    'security:revoke',
  TRUST_CHECK:     'security:check',

  // Push events (main → renderer)
  PUSH_TREE:       'workspace:push:tree',
  PUSH_INDEX:      'workspace:push:index',
  PUSH_FS_ADD:     'workspace:push:fsAdd',
  PUSH_FS_CHANGE:  'workspace:push:fsChange',
  PUSH_FS_UNLINK:  'workspace:push:fsUnlink',
} as const;

// ─── Register All Handlers ────────────────────────────────────────────────────

export function registerWorkspaceIpc(
  ws: WorkspaceService,
  win: BrowserWindow
): void {
  const send = (channel: string, payload: unknown): void => {
    if (!win.isDestroyed()) {
      win.webContents.send(channel, payload);
    }
  };

  // ── Push events from WorkspaceService to renderer ────────────────────────
  ws.on('tree:updated', (nodes) => send(WS_CHANNELS.PUSH_TREE, nodes));
  ws.on('index:complete', (stats) => send(WS_CHANNELS.PUSH_INDEX, stats));
  ws.on('fs:add', (uri) => send(WS_CHANNELS.PUSH_FS_ADD, uri));
  ws.on('fs:change', (uri) => send(WS_CHANNELS.PUSH_FS_CHANGE, uri));
  ws.on('fs:unlink', (uri) => send(WS_CHANNELS.PUSH_FS_UNLINK, uri));

  // ── Workspace lifecycle ───────────────────────────────────────────────────

  ipcMain.handle(WS_CHANNELS.PICK_FOLDER, async () => {
    const result = await dialog.showOpenDialog(win, {
      properties: ['openDirectory'],
      title: 'Open Workspace Folder',
    });
    return result.canceled ? null : result.filePaths[0];
  });

  ipcMain.handle(WS_CHANNELS.OPEN, async (_e, rootPathOrId: string) => {
    return ws.openWorkspace(rootPathOrId);
  });

  ipcMain.handle(WS_CHANNELS.CREATE, async (_e, rootPath: string, name?: string) => {
    return ws.createWorkspace(rootPath, name);
  });

  ipcMain.handle(WS_CHANNELS.CLOSE, async () => {
    await ws.closeWorkspace();
  });

  ipcMain.handle(WS_CHANNELS.DELETE, async (_e, id: string) => {
    await ws.manager.delete(id);
  });

  ipcMain.handle(WS_CHANNELS.RENAME, async (_e, id: string, name: string) => {
    return ws.manager.rename(id, name);
  });

  ipcMain.handle(WS_CHANNELS.GET_RECENT, (_e, limit?: number) => {
    return ws.getRecentWorkspaces(limit);
  });

  ipcMain.handle(WS_CHANNELS.GET_FAVORITES, () => {
    return ws.getFavoriteWorkspaces();
  });

  ipcMain.handle(WS_CHANNELS.GET_ACTIVE, () => {
    return ws.getActiveWorkspace();
  });

  ipcMain.handle(WS_CHANNELS.SET_FAVORITE, async (_e, id: string, fav: boolean) => {
    return ws.manager.setFavorite(id, fav);
  });

  ipcMain.handle(WS_CHANNELS.UPDATE_SETTINGS, async (_e, settings: Record<string, unknown>) => {
    await ws.updateWorkspaceSettings(settings);
  });

  // ── File operations ──────────────────────────────────────────────────────

  ipcMain.handle(WS_CHANNELS.FS_LIST, async (_e, absPath: string) => {
    return ws.files.listDirectory(absPath);
  });

  ipcMain.handle(WS_CHANNELS.FS_READ, async (_e, absPath: string) => {
    return ws.files.readFile(absPath);
  });

  ipcMain.handle(WS_CHANNELS.FS_WRITE, async (_e, absPath: string, content: string) => {
    await ws.files.writeFile(absPath, content);
  });

  ipcMain.handle(WS_CHANNELS.FS_CREATE_FILE, async (_e, absPath: string) => {
    await ws.files.createFile(absPath);
  });

  ipcMain.handle(WS_CHANNELS.FS_CREATE_DIR, async (_e, absPath: string) => {
    await ws.files.createFolder(absPath);
  });

  ipcMain.handle(WS_CHANNELS.FS_DELETE, async (_e, absPath: string, recursive?: boolean) => {
    await ws.files.delete(absPath, recursive);
  });

  ipcMain.handle(WS_CHANNELS.FS_RENAME, async (_e, absPath: string, newName: string) => {
    return ws.files.rename(absPath, newName);
  });

  ipcMain.handle(WS_CHANNELS.FS_MOVE, async (_e, src: string, targetDir: string) => {
    return ws.files.move(src, targetDir);
  });

  ipcMain.handle(WS_CHANNELS.FS_COPY, async (_e, src: string, targetDir: string) => {
    return ws.files.copy(src, targetDir);
  });

  ipcMain.handle(WS_CHANNELS.FS_DUPLICATE, async (_e, absPath: string) => {
    return ws.files.duplicate(absPath);
  });

  ipcMain.handle(WS_CHANNELS.FS_STAT, async (_e, absPath: string) => {
    return ws.files.stat(absPath);
  });

  // ── File Tree ────────────────────────────────────────────────────────────

  ipcMain.handle(WS_CHANNELS.TREE_GET, () => {
    return ws.tree.getTree();
  });

  ipcMain.handle(WS_CHANNELS.TREE_EXPAND, async (_e, uri: string) => {
    await ws.tree.expandNode(uri);
    return ws.tree.flattenVisible();
  });

  ipcMain.handle(WS_CHANNELS.TREE_COLLAPSE, (_e, uri: string) => {
    ws.tree.collapseNode(uri);
    return ws.tree.flattenVisible();
  });

  ipcMain.handle(WS_CHANNELS.TREE_REFRESH, async (_e, uri: string) => {
    await ws.tree.refreshNode(uri);
  });

  ipcMain.handle(WS_CHANNELS.TREE_SET_HIDDEN, (_e, show: boolean) => {
    ws.tree.setShowHidden(show);
    ws.files.setShowHidden(show);
  });

  // ── Search ───────────────────────────────────────────────────────────────

  ipcMain.handle(WS_CHANNELS.SEARCH_FILES, async (_e, query: Record<string, unknown>) => {
    return ws.search.searchFiles(query as never);
  });

  ipcMain.handle(WS_CHANNELS.SEARCH_FOLDERS, async (_e, query: Record<string, unknown>) => {
    return ws.search.searchFolders(query as never);
  });

  // ── Index ────────────────────────────────────────────────────────────────

  ipcMain.handle(WS_CHANNELS.INDEX_STATS, () => {
    return ws.index.getStats();
  });

  ipcMain.handle(WS_CHANNELS.INDEX_SEARCH, (_e, query: string, max?: number) => {
    return ws.index.search(query, max);
  });

  // ── Session ──────────────────────────────────────────────────────────────

  ipcMain.handle(WS_CHANNELS.SESSION_GET, () => {
    return ws.session.getSession();
  });

  ipcMain.handle(WS_CHANNELS.SESSION_ADD_TAB, async (_e, uri: string) => {
    await ws.session.addTab(uri);
    await ws.trackRecentFile(uri);
  });

  ipcMain.handle(WS_CHANNELS.SESSION_REM_TAB, async (_e, uri: string) => {
    await ws.session.removeTab(uri);
  });

  ipcMain.handle(WS_CHANNELS.SESSION_SET_TAB, async (_e, uri: string) => {
    await ws.session.setActiveTab(uri);
  });

  ipcMain.handle(WS_CHANNELS.SESSION_PIN, async (_e, uri: string) => {
    await ws.session.pinFile(uri);
  });

  ipcMain.handle(WS_CHANNELS.SESSION_UNPIN, async (_e, uri: string) => {
    await ws.session.unpinFile(uri);
  });

  ipcMain.handle(WS_CHANNELS.SESSION_LAYOUT, async (_e, layout: Record<string, unknown>) => {
    await ws.session.setLayoutState(layout as never);
  });

  ipcMain.handle(WS_CHANNELS.SESSION_SCROLL, async (_e, uri: string, pos: number) => {
    await ws.session.setScrollPosition(uri, pos);
  });

  ipcMain.handle(WS_CHANNELS.SESSION_DIRS, async (_e, uris: string[]) => {
    await ws.session.setExpandedDirs(uris);
  });

  // ── Security ─────────────────────────────────────────────────────────────

  ipcMain.handle(WS_CHANNELS.TRUST_GRANT, async (_e, absPath: string) => {
    return ws.security.trust(absPath);
  });

  ipcMain.handle(WS_CHANNELS.TRUST_REVOKE, async (_e, absPath: string) => {
    await ws.security.revoke(absPath);
  });

  ipcMain.handle(WS_CHANNELS.TRUST_CHECK, (_e, absPath: string) => {
    return ws.security.getTrustLevel(absPath);
  });

  log.info('Workspace IPC handlers registered');
}

// ─── Cleanup ──────────────────────────────────────────────────────────────────

export function removeWorkspaceIpc(): void {
  for (const channel of Object.values(WS_CHANNELS)) {
    ipcMain.removeHandler(channel);
  }
}
