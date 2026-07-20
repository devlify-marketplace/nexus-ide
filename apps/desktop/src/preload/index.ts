/**
 * Nexus IDE — Electron Preload Script (Phase 3)
 *
 * Bridges the renderer to the main process via contextBridge.
 * Exposes typed APIs for: app, window, config, theme, plugins,
 * workspace, fs, tree, search, session, security.
 */

import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '@nexus/shared';
import { WS_CHANNELS } from '../main/workspace-ipc';

const invoke = <T>(ch: string, ...args: unknown[]): Promise<T> =>
  ipcRenderer.invoke(ch, ...args) as Promise<T>;

// ─── Full NexusAPI ────────────────────────────────────────────────────────────

const nexusAPI = {
  // ── App ─────────────────────────────────────────────────────────────────
  app: {
    getVersion: (): Promise<string> => invoke(IPC_CHANNELS.APP_VERSION),
  },

  // ── Window ──────────────────────────────────────────────────────────────
  window: {
    minimize:   (): void => ipcRenderer.send(IPC_CHANNELS.WINDOW_MINIMIZE),
    maximize:   (): void => ipcRenderer.send(IPC_CHANNELS.WINDOW_MAXIMIZE),
    close:      (): void => ipcRenderer.send(IPC_CHANNELS.WINDOW_CLOSE),
    fullscreen: (): void => ipcRenderer.send(IPC_CHANNELS.WINDOW_FULLSCREEN),
  },

  // ── Config ──────────────────────────────────────────────────────────────
  config: {
    get: (): Promise<unknown>                              => invoke(IPC_CHANNELS.CONFIG_GET),
    set: (s: string, k: string, v: unknown): Promise<void> => invoke(IPC_CHANNELS.CONFIG_SET, s, k, v),
  },

  // ── Theme ───────────────────────────────────────────────────────────────
  theme: {
    list: (): Promise<{ id: string; name: string; kind: string }[]>   => invoke(IPC_CHANNELS.THEME_LIST),
    get:  (): Promise<{ id: string; name: string; kind: string }>     => invoke(IPC_CHANNELS.THEME_GET),
    set:  (themeId: string): Promise<void>                            => invoke(IPC_CHANNELS.THEME_SET, themeId),
  },

  // ── Plugins ─────────────────────────────────────────────────────────────
  plugins: {
    list: (): Promise<{ id: string; name: string; version: string; state: string }[]> =>
      invoke(IPC_CHANNELS.PLUGIN_LIST),
  },

  // ── Workspace lifecycle ──────────────────────────────────────────────────
  workspace: {
    pickFolder:     (): Promise<string | null>                           => invoke(WS_CHANNELS.PICK_FOLDER),
    open:           (idOrPath: string): Promise<unknown>                 => invoke(WS_CHANNELS.OPEN, idOrPath),
    create:         (rootPath: string, name?: string): Promise<unknown>  => invoke(WS_CHANNELS.CREATE, rootPath, name),
    close:          (): Promise<void>                                    => invoke(WS_CHANNELS.CLOSE),
    delete:         (id: string): Promise<void>                          => invoke(WS_CHANNELS.DELETE, id),
    rename:         (id: string, name: string): Promise<unknown>         => invoke(WS_CHANNELS.RENAME, id, name),
    getRecent:      (limit?: number): Promise<unknown[]>                 => invoke(WS_CHANNELS.GET_RECENT, limit),
    getFavorites:   (): Promise<unknown[]>                               => invoke(WS_CHANNELS.GET_FAVORITES),
    getActive:      (): Promise<unknown>                                 => invoke(WS_CHANNELS.GET_ACTIVE),
    setFavorite:    (id: string, fav: boolean): Promise<unknown>         => invoke(WS_CHANNELS.SET_FAVORITE, id, fav),
    updateSettings: (s: Record<string, unknown>): Promise<void>          => invoke(WS_CHANNELS.UPDATE_SETTINGS, s),
  },

  // ── File System ─────────────────────────────────────────────────────────
  fs: {
    list:       (absPath: string): Promise<unknown[]>                      => invoke(WS_CHANNELS.FS_LIST, absPath),
    read:       (absPath: string): Promise<string>                         => invoke(WS_CHANNELS.FS_READ, absPath),
    write:      (absPath: string, content: string): Promise<void>          => invoke(WS_CHANNELS.FS_WRITE, absPath, content),
    createFile: (absPath: string): Promise<void>                           => invoke(WS_CHANNELS.FS_CREATE_FILE, absPath),
    createDir:  (absPath: string): Promise<void>                           => invoke(WS_CHANNELS.FS_CREATE_DIR, absPath),
    delete:     (absPath: string, recursive?: boolean): Promise<void>      => invoke(WS_CHANNELS.FS_DELETE, absPath, recursive),
    rename:     (absPath: string, newName: string): Promise<string>        => invoke(WS_CHANNELS.FS_RENAME, absPath, newName),
    move:       (src: string, targetDir: string): Promise<string>          => invoke(WS_CHANNELS.FS_MOVE, src, targetDir),
    copy:       (src: string, targetDir: string): Promise<string>          => invoke(WS_CHANNELS.FS_COPY, src, targetDir),
    duplicate:  (absPath: string): Promise<string>                         => invoke(WS_CHANNELS.FS_DUPLICATE, absPath),
    stat:       (absPath: string): Promise<unknown>                        => invoke(WS_CHANNELS.FS_STAT, absPath),
  },

  // ── File Tree ───────────────────────────────────────────────────────────
  tree: {
    get:       (): Promise<unknown[]>                        => invoke(WS_CHANNELS.TREE_GET),
    expand:    (uri: string): Promise<unknown[]>             => invoke(WS_CHANNELS.TREE_EXPAND, uri),
    collapse:  (uri: string): Promise<unknown[]>             => invoke(WS_CHANNELS.TREE_COLLAPSE, uri),
    refresh:   (uri: string): Promise<void>                  => invoke(WS_CHANNELS.TREE_REFRESH, uri),
    setHidden: (show: boolean): Promise<void>                => invoke(WS_CHANNELS.TREE_SET_HIDDEN, show),
  },

  // ── Search ──────────────────────────────────────────────────────────────
  search: {
    files:   (query: Record<string, unknown>): Promise<unknown> => invoke(WS_CHANNELS.SEARCH_FILES, query),
    folders: (query: Record<string, unknown>): Promise<unknown> => invoke(WS_CHANNELS.SEARCH_FOLDERS, query),
    index:   (q: string, max?: number): Promise<unknown[]>      => invoke(WS_CHANNELS.INDEX_SEARCH, q, max),
  },

  // ── Session ─────────────────────────────────────────────────────────────
  session: {
    get:             (): Promise<unknown>                           => invoke(WS_CHANNELS.SESSION_GET),
    addTab:          (uri: string): Promise<void>                   => invoke(WS_CHANNELS.SESSION_ADD_TAB, uri),
    removeTab:       (uri: string): Promise<void>                   => invoke(WS_CHANNELS.SESSION_REM_TAB, uri),
    setActiveTab:    (uri: string): Promise<void>                   => invoke(WS_CHANNELS.SESSION_SET_TAB, uri),
    pin:             (uri: string): Promise<void>                   => invoke(WS_CHANNELS.SESSION_PIN, uri),
    unpin:           (uri: string): Promise<void>                   => invoke(WS_CHANNELS.SESSION_UNPIN, uri),
    setLayout:       (l: Record<string, unknown>): Promise<void>    => invoke(WS_CHANNELS.SESSION_LAYOUT, l),
    setScroll:       (uri: string, pos: number): Promise<void>      => invoke(WS_CHANNELS.SESSION_SCROLL, uri, pos),
    setExpandedDirs: (uris: string[]): Promise<void>                => invoke(WS_CHANNELS.SESSION_DIRS, uris),
  },

  // ── Security ────────────────────────────────────────────────────────────
  security: {
    trust:  (absPath: string): Promise<unknown> => invoke(WS_CHANNELS.TRUST_GRANT, absPath),
    revoke: (absPath: string): Promise<void>    => invoke(WS_CHANNELS.TRUST_REVOKE, absPath),
    check:  (absPath: string): Promise<string>  => invoke(WS_CHANNELS.TRUST_CHECK, absPath),
  },

  // ── Push subscriptions (main → renderer) ────────────────────────────────
  on: (channel: string, callback: (...args: unknown[]) => void): (() => void) => {
    const ALLOWED: string[] = [
      'command:openPreferences', 'command:newFile',
      'command:openFolder',      'command:save',
      IPC_CHANNELS.FS_FILE_CHANGED,
      WS_CHANNELS.PUSH_TREE,
      WS_CHANNELS.PUSH_INDEX,
      WS_CHANNELS.PUSH_FS_ADD,
      WS_CHANNELS.PUSH_FS_CHANGE,
      WS_CHANNELS.PUSH_FS_UNLINK,
    ];
    if (!ALLOWED.includes(channel)) {
      throw new Error(`Preload: blocked channel '${channel}'`);
    }
    const listener = (_: Electron.IpcRendererEvent, ...args: unknown[]): void =>
      callback(...args);
    ipcRenderer.on(channel, listener);
    return () => ipcRenderer.removeListener(channel, listener);
  },
};

// ─── Expose ──────────────────────────────────────────────────────────────────

contextBridge.exposeInMainWorld('nexus', nexusAPI);
export type NexusAPI = typeof nexusAPI;
