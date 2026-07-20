/**
 * @nexus/workspace — Session Service
 *
 * Persists and restores the full IDE session state across restarts.
 * Stores: open workspace, tabs, scroll positions, panel state,
 * sidebar state, pinned files, and recent files.
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';
import type { ISessionState } from './types';

// ─── Constants ────────────────────────────────────────────────────────────────

const NEXUS_DIR = path.join(os.homedir(), '.nexus');
const DEFAULT_SESSION_FILE = path.join(NEXUS_DIR, 'session.json');

// ─── Session Service ────────────────────────────────────────────────────────────

export class SessionService {
  private readonly _log: ILogger;
  private _session: ISessionState = this._defaultSession();
  private readonly _sessionFile: string;

  constructor(sessionFile?: string) {
    this._log = Logger.create('SessionService');
    this._sessionFile = sessionFile ?? DEFAULT_SESSION_FILE;
  }

  // ─── Lifecycle ───────────────────────────────────────────────────────────

  public async initialize(): Promise<ISessionState> {
    await this._ensureDir();
    await this._load();
    this._log.info('Session loaded', {
      workspaceId: this._session.workspaceId,
      openTabs: this._session.openTabs.length,
    });
    return this._session;
  }

  // ─── Get / Set ───────────────────────────────────────────────────────────

  public getSession(): ISessionState {
    return { ...this._session };
  }

  public async updateSession(partial: Partial<ISessionState>): Promise<void> {
    this._session = { ...this._session, ...partial, timestamp: Date.now() };
    await this._persist();
  }

  // ─── Open Tabs ───────────────────────────────────────────────────────────

  public async addTab(uri: string): Promise<void> {
    if (!this._session.openTabs.includes(uri)) {
      this._session.openTabs = [...this._session.openTabs, uri];
      await this._persist();
    }
  }

  public async removeTab(uri: string): Promise<void> {
    this._session.openTabs = this._session.openTabs.filter(t => t !== uri);
    if (this._session.activeTab === uri) {
      this._session.activeTab = this._session.openTabs[this._session.openTabs.length - 1];
    }
    await this._persist();
  }

  public async setActiveTab(uri: string): Promise<void> {
    this._session.activeTab = uri;
    await this._persist();
  }

  // ─── Recent Files ────────────────────────────────────────────────────────

  public async trackRecentFile(uri: string, max = 50): Promise<void> {
    const recent = [uri, ...this._session.recentFiles.filter(u => u !== uri)].slice(0, max);
    this._session.recentFiles = recent;
    await this._persist();
  }

  // ─── Pinned Files ────────────────────────────────────────────────────────

  public async pinFile(uri: string): Promise<void> {
    if (!this._session.pinnedFiles.includes(uri)) {
      this._session.pinnedFiles = [...this._session.pinnedFiles, uri];
      await this._persist();
    }
  }

  public async unpinFile(uri: string): Promise<void> {
    this._session.pinnedFiles = this._session.pinnedFiles.filter(u => u !== uri);
    await this._persist();
  }

  // ─── Expanded Dirs ───────────────────────────────────────────────────────

  public async setExpandedDirs(uris: string[]): Promise<void> {
    this._session.expandedDirs = uris;
    await this._persist();
  }

  // ─── Scroll Positions ────────────────────────────────────────────────────

  public async setScrollPosition(uri: string, position: number): Promise<void> {
    this._session.scrollPositions = {
      ...this._session.scrollPositions,
      [uri]: position,
    };
    await this._persist();
  }

  // ─── Layout ──────────────────────────────────────────────────────────────

  public async setLayoutState(layout: {
    sidebarVisible?: boolean;
    sidebarWidth?: number;
    bottomPanelVisible?: boolean;
    bottomPanelHeight?: number;
    activePanel?: string;
  }): Promise<void> {
    this._session = { ...this._session, ...layout };
    await this._persist();
  }

  // ─── Workspace Link ──────────────────────────────────────────────────────

  public async setWorkspace(workspaceId: string, rootPaths: string[]): Promise<void> {
    this._session.workspaceId = workspaceId;
    this._session.rootPaths = rootPaths;
    await this._persist();
  }

  // ─── Persistence ─────────────────────────────────────────────────────────

  private async _ensureDir(): Promise<void> {
    await fs.mkdir(path.dirname(this._sessionFile), { recursive: true });
  }

  private async _load(): Promise<void> {
    try {
      const raw = await fs.readFile(this._sessionFile, 'utf-8');
      this._session = { ...this._defaultSession(), ...JSON.parse(raw) };
    } catch {
      this._session = this._defaultSession();
    }
  }

  private async _persist(): Promise<void> {
    try {
      await fs.writeFile(this._sessionFile, JSON.stringify(this._session, null, 2), 'utf-8');
    } catch (err) {
      this._log.error('Failed to persist session', { err });
    }
  }

  private _defaultSession(): ISessionState {
    return {
      rootPaths: [],
      openTabs: [],
      sidebarVisible: true,
      sidebarWidth: 280,
      bottomPanelVisible: true,
      bottomPanelHeight: 250,
      recentFiles: [],
      pinnedFiles: [],
      scrollPositions: {},
      expandedDirs: [],
      timestamp: Date.now(),
    };
  }
}
