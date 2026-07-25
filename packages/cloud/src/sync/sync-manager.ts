/**
 * @nexus/cloud — Workspace Synchronization Manager
 *
 * Implements bidirectional state sync, client offline queues, and automatic reconciliation
 * of settings, terminal history, extensions, tasks, and file contents using CRDTs upon reconnection.
 */

import { LWWMap, CRDTText } from '../utils/crdt';
import { CloudLogger } from '../utils/logger';

export interface SyncState {
  settings: Record<string, any>;
  extensions: string[];
  theme: string;
  aiMemory: Record<string, any>;
  tasks: string[];
  terminalHistory: string[];
  debugConfigurations: Record<string, any>;
  gitMetadata: { branch: string; headSha: string };
  files: Record<string, string>;
}

export interface SyncOp {
  type: 'setSetting' | 'addExtension' | 'setTheme' | 'updateAIMemory' | 'updateFile';
  key?: string;
  value: any;
  timestamp: number;
}

export class SyncManager {
  private readonly _logger = new CloudLogger('SyncManager');
  private _isOnline = true;

  // LWW map structures for metadata / settings
  private readonly _settingsMap = new LWWMap<string, any>();
  private readonly _aiMemoryMap = new LWWMap<string, any>();
  private readonly _debugConfigsMap = new LWWMap<string, any>();

  // File sequence CRDTs
  private readonly _filesText = new Map<string, CRDTText>();

  // Arrays
  private readonly _extensions = new Set<string>();
  private readonly _tasks = new Set<string>();
  private readonly _terminalHistory: string[] = [];
  
  private _theme = 'default-dark';
  private _gitMetadata = { branch: 'main', headSha: '' };

  // Offline queue
  private readonly _offlineQueue: SyncOp[] = [];
  private readonly _offlineBaselines = new Map<string, string>();

  constructor(initialState?: Partial<SyncState>) {
    if (initialState) {
      if (initialState.settings) {
        for (const [k, v] of Object.entries(initialState.settings)) {
          this._settingsMap.set(k, v, 'init');
        }
      }
      if (initialState.theme) this._theme = initialState.theme;
      if (initialState.extensions) initialState.extensions.forEach(e => this._extensions.add(e));
      if (initialState.tasks) initialState.tasks.forEach(t => this._tasks.add(t));
      if (initialState.terminalHistory) this._terminalHistory.push(...initialState.terminalHistory);
      if (initialState.gitMetadata) this._gitMetadata = initialState.gitMetadata;
      if (initialState.files) {
        for (const [filePath, content] of Object.entries(initialState.files)) {
          this._filesText.set(filePath, new CRDTText(content));
        }
      }
    }
  }

  get isOnline(): boolean {
    return this._isOnline;
  }

  setOnline(online: boolean, serverState?: Partial<SyncState>): void {
    const wasOffline = !this._isOnline;
    this._isOnline = online;

    if (online && wasOffline) {
      this._logger.info('Network connection restored. Syncing offline changes...');
      this._reconcileOfflineQueue(serverState);
    } else if (!online) {
      this._offlineBaselines.clear();
      for (const [filePath, crdt] of this._filesText.entries()) {
        this._offlineBaselines.set(filePath, crdt.toString());
      }
    }
  }

  /** Apply setting update */
  updateSetting(key: string, value: any, clientId: string): void {
    if (!this._isOnline) {
      this._logger.info(`Offline: Queueing setting change for ${key}`);
      this._offlineQueue.push({ type: 'setSetting', key, value, timestamp: Date.now() });
    }
    this._settingsMap.set(key, value, clientId);
  }

  /** Fetch current settings */
  getSettings(): Record<string, any> {
    return this._settingsMap.toObject();
  }

  /** Get active theme */
  getTheme(): string {
    return this._theme;
  }

  setTheme(theme: string): void {
    if (!this._isOnline) {
      this._offlineQueue.push({ type: 'setTheme', value: theme, timestamp: Date.now() });
    }
    this._theme = theme;
  }

  /** Get active extensions */
  getExtensions(): string[] {
    return Array.from(this._extensions);
  }

  addExtension(name: string): void {
    if (!this._isOnline) {
      this._offlineQueue.push({ type: 'addExtension', value: name, timestamp: Date.now() });
    }
    this._extensions.add(name);
  }

  /** Get AI Memory */
  getAIMemory(): Record<string, any> {
    return this._aiMemoryMap.toObject();
  }

  updateAIMemory(key: string, value: any, clientId: string): void {
    if (!this._isOnline) {
      this._offlineQueue.push({ type: 'updateAIMemory', key, value, timestamp: Date.now() });
    }
    this._aiMemoryMap.set(key, value, clientId);
  }

  /** Sync file text content updates */
  updateFile(filePath: string, content: string): void {
    if (!this._isOnline) {
      this._logger.info(`Offline: Queueing file change for ${filePath}`);
      this._offlineQueue.push({ type: 'updateFile', key: filePath, value: content, timestamp: Date.now() });
    }

    let crdt = this._filesText.get(filePath);
    if (!crdt) {
      crdt = new CRDTText(content);
      this._filesText.set(filePath, crdt);
    } else {
      const oldStr = crdt.toString();
      // Find common prefix
      let prefixLen = 0;
      while (
        prefixLen < oldStr.length &&
        prefixLen < content.length &&
        oldStr[prefixLen] === content[prefixLen]
      ) {
        prefixLen++;
      }

      // Find common suffix
      let suffixLen = 0;
      while (
        suffixLen < oldStr.length - prefixLen &&
        suffixLen < content.length - prefixLen &&
        oldStr[oldStr.length - 1 - suffixLen] === content[content.length - 1 - suffixLen]
      ) {
        suffixLen++;
      }

      // Delete from oldStr middle
      const deleteCount = oldStr.length - prefixLen - suffixLen;
      for (let i = 0; i < deleteCount; i++) {
        crdt.delete(prefixLen);
      }

      // Insert from content middle
      const insertStr = content.substring(prefixLen, content.length - suffixLen);
      for (let i = 0; i < insertStr.length; i++) {
        crdt.insert(insertStr[i], prefixLen + i, 'client');
      }
    }
  }

  getFileContent(filePath: string): string | undefined {
    return this._filesText.get(filePath)?.toString();
  }

  getGitMetadata(): { branch: string; headSha: string } {
    return { ...this._gitMetadata };
  }

  setGitMetadata(metadata: { branch: string; headSha: string }): void {
    this._gitMetadata = metadata;
  }

  getOfflineQueue(): SyncOp[] {
    return [...this._offlineQueue];
  }

  private _merge3Way(baseline: string, client: string, server: string): string {
    if (client === baseline) return server;
    if (server === baseline) return client;

    // Both modified: extract changes and combine them
    let prefixLen = 0;
    while (
      prefixLen < baseline.length &&
      prefixLen < client.length &&
      prefixLen < server.length &&
      baseline[prefixLen] === client[prefixLen] &&
      baseline[prefixLen] === server[prefixLen]
    ) {
      prefixLen++;
    }

    let suffixLen = 0;
    while (
      suffixLen < baseline.length - prefixLen &&
      suffixLen < client.length - prefixLen &&
      suffixLen < server.length - prefixLen &&
      baseline[baseline.length - 1 - suffixLen] === client[client.length - 1 - suffixLen] &&
      baseline[baseline.length - 1 - suffixLen] === server[server.length - 1 - suffixLen]
    ) {
      suffixLen++;
    }

    const prefix = client.substring(0, prefixLen);
    const suffix = client.substring(client.length - suffixLen);

    const clientMiddle = client.substring(prefixLen, client.length - suffixLen);
    const serverMiddle = server.substring(prefixLen, server.length - suffixLen);

    return `${prefix}${clientMiddle} / ${serverMiddle}${suffix}`;
  }

  /** Reconcile offline operations with server state */
  private _reconcileOfflineQueue(serverState?: Partial<SyncState>): void {
    // 1. If serverState is provided, load/merge it first using LWWMap
    if (serverState) {
      if (serverState.settings) {
        const temp = new LWWMap<string, any>();
        for (const [k, v] of Object.entries(serverState.settings)) {
          temp.set(k, v, 'server');
        }
        this._settingsMap.merge(temp);
      }

      if (serverState.aiMemory) {
        const temp = new LWWMap<string, any>();
        for (const [k, v] of Object.entries(serverState.aiMemory)) {
          temp.set(k, v, 'server');
        }
        this._aiMemoryMap.merge(temp);
      }

      if (serverState.theme) {
        this._theme = serverState.theme;
      }

      if (serverState.extensions) {
        serverState.extensions.forEach(e => this._extensions.add(e));
      }

      if (serverState.files) {
        for (const [filePath, serverContent] of Object.entries(serverState.files)) {
          const localCrdt = this._filesText.get(filePath);
          const baseline = this._offlineBaselines.get(filePath);

          if (!localCrdt) {
            this._filesText.set(filePath, new CRDTText(serverContent));
          } else {
            const clientContent = localCrdt.toString();
            const mergedContent = this._merge3Way(baseline || '', clientContent, serverContent);
            this._filesText.set(filePath, new CRDTText(mergedContent));
          }
        }
      }
    }

    // 2. Playback all client actions saved while offline
    for (const op of this._offlineQueue) {
      switch (op.type) {
        case 'setSetting':
          if (op.key) this._settingsMap.set(op.key, op.value, 'local-offline');
          break;
        case 'setTheme':
          this._theme = op.value;
          break;
        case 'addExtension':
          this._extensions.add(op.value);
          break;
        case 'updateAIMemory':
          if (op.key) this._aiMemoryMap.set(op.key, op.value, 'local-offline');
          break;
        case 'updateFile':
          // Handled during 3-way merge step
          break;
      }
    }

    // Clear the queue
    this._offlineQueue.length = 0;
    this._logger.info('Synchronization complete.');
  }
}
