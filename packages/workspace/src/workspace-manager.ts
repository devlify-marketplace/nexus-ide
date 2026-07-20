/**
 * @nexus/workspace — Workspace Manager
 *
 * Full lifecycle management for workspaces:
 * create, open, close, rename, delete, favorites, history, profiles.
 * Persists metadata to ~/.nexus/workspaces.json for session restoration.
 */

import * as fs from 'fs/promises';
import * as fsSync from 'fs';
import * as path from 'path';
import * as os from 'os';
import { TypedEventEmitter, generateId } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';
import type { IWorkspaceMeta, IWorkspaceSettings } from './types';

// ─── Events ───────────────────────────────────────────────────────────────────

type WorkspaceManagerEvents = {
  'workspace:created': IWorkspaceMeta;
  'workspace:opened': IWorkspaceMeta;
  'workspace:closed': string;
  'workspace:deleted': string;
  'workspace:renamed': IWorkspaceMeta;
  'workspace:favorited': IWorkspaceMeta;
  'workspace:settings:changed': IWorkspaceMeta;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const NEXUS_DIR = path.join(os.homedir(), '.nexus');
const WORKSPACES_FILE = path.join(NEXUS_DIR, 'workspaces.json');
const MAX_RECENT = 20;

// ─── Workspace Manager ────────────────────────────────────────────────────────

export class WorkspaceManager
  extends TypedEventEmitter<WorkspaceManagerEvents>
  implements IDisposable
{
  private readonly _log: ILogger;
  private _workspaces: Map<string, IWorkspaceMeta> = new Map();
  private _activeId: string | null = null;

  constructor() {
    super();
    this._log = Logger.create('WorkspaceManager');
  }

  // ─── Lifecycle ───────────────────────────────────────────────────────────

  public async initialize(): Promise<void> {
    await this._ensureNexusDir();
    await this._load();
    this._log.info('WorkspaceManager initialized', { count: this._workspaces.size });
  }

  // ─── Create ──────────────────────────────────────────────────────────────

  public async create(
    rootPaths: string[],
    name?: string,
    profile = 'default'
  ): Promise<IWorkspaceMeta> {
    const id = generateId('ws');
    const derivedName = name ?? path.basename(rootPaths[0] ?? 'Untitled');
    const now = Date.now();

    const meta: IWorkspaceMeta = {
      id,
      name: derivedName,
      rootPaths,
      createdAt: now,
      lastOpenedAt: now,
      isFavorite: false,
      profile,
      settings: {},
    };

    this._workspaces.set(id, meta);
    this._activeId = id;
    await this._persist();

    this._log.info('Workspace created', { id, name: derivedName });
    this.emit('workspace:created', meta);
    return meta;
  }

  // ─── Open ────────────────────────────────────────────────────────────────

  public async open(idOrPath: string): Promise<IWorkspaceMeta | null> {
    // Try by ID first
    let meta = this._workspaces.get(idOrPath);

    // Try by rootPath match
    if (!meta) {
      meta = [...this._workspaces.values()].find(w => w.rootPaths.includes(idOrPath));
    }

    if (!meta) {
      // Auto-create for new paths
      if (fsSync.existsSync(idOrPath)) {
        meta = await this.create([idOrPath]);
      } else {
        this._log.warn('Workspace not found', { id: idOrPath });
        return null;
      }
    }

    meta.lastOpenedAt = Date.now();
    this._activeId = meta.id;
    await this._persist();

    this._log.info('Workspace opened', { id: meta.id, name: meta.name });
    this.emit('workspace:opened', meta);
    return meta;
  }

  // ─── Close ───────────────────────────────────────────────────────────────

  public async close(id?: string): Promise<void> {
    const targetId = id ?? this._activeId;
    if (!targetId) return;

    if (this._activeId === targetId) {
      this._activeId = null;
    }

    await this._persist();
    this._log.info('Workspace closed', { id: targetId });
    this.emit('workspace:closed', targetId);
  }

  // ─── Rename ──────────────────────────────────────────────────────────────

  public async rename(id: string, newName: string): Promise<IWorkspaceMeta | null> {
    const meta = this._workspaces.get(id);
    if (!meta) return null;

    meta.name = newName;
    await this._persist();

    this._log.info('Workspace renamed', { id, name: newName });
    this.emit('workspace:renamed', meta);
    return meta;
  }

  // ─── Delete ──────────────────────────────────────────────────────────────

  public async delete(id: string): Promise<void> {
    if (!this._workspaces.has(id)) return;

    this._workspaces.delete(id);
    if (this._activeId === id) this._activeId = null;
    await this._persist();

    this._log.info('Workspace deleted', { id });
    this.emit('workspace:deleted', id);
  }

  // ─── Favorites ───────────────────────────────────────────────────────────

  public async setFavorite(id: string, favorite: boolean): Promise<IWorkspaceMeta | null> {
    const meta = this._workspaces.get(id);
    if (!meta) return null;

    meta.isFavorite = favorite;
    await this._persist();

    this.emit('workspace:favorited', meta);
    return meta;
  }

  public getFavorites(): IWorkspaceMeta[] {
    return [...this._workspaces.values()].filter(w => w.isFavorite);
  }

  // ─── Multi-Root ──────────────────────────────────────────────────────────

  public async addRoot(id: string, rootPath: string): Promise<IWorkspaceMeta | null> {
    const meta = this._workspaces.get(id);
    if (!meta) return null;
    if (!meta.rootPaths.includes(rootPath)) {
      meta.rootPaths.push(rootPath);
      await this._persist();
    }
    return meta;
  }

  public async removeRoot(id: string, rootPath: string): Promise<IWorkspaceMeta | null> {
    const meta = this._workspaces.get(id);
    if (!meta) return null;
    meta.rootPaths = meta.rootPaths.filter(p => p !== rootPath);
    await this._persist();
    return meta;
  }

  // ─── Settings ────────────────────────────────────────────────────────────

  public async updateSettings(
    id: string,
    settings: Partial<IWorkspaceSettings>
  ): Promise<IWorkspaceMeta | null> {
    const meta = this._workspaces.get(id);
    if (!meta) return null;

    meta.settings = { ...meta.settings, ...settings };
    await this._persist();

    this.emit('workspace:settings:changed', meta);
    return meta;
  }

  public getSettings(id: string): IWorkspaceSettings | null {
    return this._workspaces.get(id)?.settings ?? null;
  }

  // ─── History / Recents ───────────────────────────────────────────────────

  public getRecent(limit = MAX_RECENT): IWorkspaceMeta[] {
    return [...this._workspaces.values()]
      .sort((a, b) => b.lastOpenedAt - a.lastOpenedAt)
      .slice(0, limit);
  }

  public getAll(): IWorkspaceMeta[] {
    return [...this._workspaces.values()];
  }

  public getActive(): IWorkspaceMeta | null {
    return this._activeId ? (this._workspaces.get(this._activeId) ?? null) : null;
  }

  public getById(id: string): IWorkspaceMeta | null {
    return this._workspaces.get(id) ?? null;
  }

  // ─── Persistence ─────────────────────────────────────────────────────────

  private async _ensureNexusDir(): Promise<void> {
    await fs.mkdir(NEXUS_DIR, { recursive: true });
  }

  private async _load(): Promise<void> {
    try {
      const raw = await fs.readFile(WORKSPACES_FILE, 'utf-8');
      const list: IWorkspaceMeta[] = JSON.parse(raw);
      for (const meta of list) {
        this._workspaces.set(meta.id, meta);
      }
    } catch {
      // First run or corrupted file — start fresh
      this._workspaces.clear();
    }
  }

  private async _persist(): Promise<void> {
    try {
      await fs.mkdir(NEXUS_DIR, { recursive: true });
      const list = [...this._workspaces.values()];
      await fs.writeFile(WORKSPACES_FILE, JSON.stringify(list, null, 2), 'utf-8');
    } catch (err) {
      this._log.error('Failed to persist workspaces', { err });
    }
  }

  public dispose(): void {
    this.removeAllListeners();
  }
}
