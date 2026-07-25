/**
 * @nexus/plugins — Plugin Registry
 *
 * In-memory registry with optional persistence for all installed/registered plugins.
 */

import * as fs from 'fs';
import * as path from 'path';
import type { IPluginManifest } from '../models/plugin-manifest';
import type { IPluginRegistryEntry, PluginState } from '../models/plugin-events';

export class PluginRegistry {
  private readonly _entries: Map<string, IPluginRegistryEntry> = new Map();
  private readonly _persistPath?: string;

  constructor(persistPath?: string) {
    this._persistPath = persistPath;
    if (persistPath) {
      this._load();
    }
  }

  // ── CRUD ────────────────────────────────────────────────────────────────────

  register(manifest: IPluginManifest, installPath?: string): IPluginRegistryEntry {
    const existing = this._entries.get(manifest.id);
    if (existing) {
      // Update manifest but preserve runtime state
      existing.manifest = manifest;
      if (installPath) existing.installPath = installPath;
      this._persist();
      return existing;
    }

    const entry: IPluginRegistryEntry = {
      manifest,
      state: 'unloaded',
      installedAt: Date.now(),
      installPath,
    };
    this._entries.set(manifest.id, entry);
    this._persist();
    return entry;
  }

  unregister(id: string): boolean {
    const removed = this._entries.delete(id);
    if (removed) this._persist();
    return removed;
  }

  get(id: string): IPluginRegistryEntry | undefined {
    return this._entries.get(id);
  }

  has(id: string): boolean {
    return this._entries.has(id);
  }

  getAll(): IPluginRegistryEntry[] {
    return [...this._entries.values()];
  }

  getByState(state: PluginState): IPluginRegistryEntry[] {
    return [...this._entries.values()].filter(e => e.state === state);
  }

  setState(id: string, state: PluginState): void {
    const entry = this._entries.get(id);
    if (entry) {
      entry.state = state;
      if (state === 'active') entry.enabledAt = Date.now();
      this._persist();
    }
  }

  setUpdateAvailable(id: string, newVersion: string): void {
    const entry = this._entries.get(id);
    if (entry) {
      entry.updateAvailable = newVersion;
    }
  }

  // ── Persistence ──────────────────────────────────────────────────────────────

  private _persist(): void {
    if (!this._persistPath) return;
    try {
      const dir = path.dirname(this._persistPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      // Only persist manifest + install metadata (not runtime objects)
      const serialisable = [...this._entries.values()].map(e => ({
        manifest: e.manifest,
        state: e.state === 'active' ? 'unloaded' : e.state, // Reset active state on reload
        installedAt: e.installedAt,
        installPath: e.installPath,
        updateAvailable: e.updateAvailable,
      }));
      fs.writeFileSync(this._persistPath, JSON.stringify(serialisable, null, 2), 'utf-8');
    } catch {
      // Non-fatal
    }
  }

  private _load(): void {
    if (!this._persistPath || !fs.existsSync(this._persistPath)) return;
    try {
      const raw = fs.readFileSync(this._persistPath, 'utf-8');
      const items = JSON.parse(raw) as Array<{
        manifest: IPluginManifest;
        state: PluginState;
        installedAt: number;
        installPath?: string;
        updateAvailable?: string;
      }>;
      for (const item of items) {
        this._entries.set(item.manifest.id, {
          manifest: item.manifest,
          state: item.state,
          installedAt: item.installedAt,
          installPath: item.installPath,
          updateAvailable: item.updateAvailable,
        });
      }
    } catch {
      // Corrupt registry file — start fresh
    }
  }
}
