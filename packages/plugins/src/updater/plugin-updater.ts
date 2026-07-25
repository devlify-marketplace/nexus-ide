/**
 * @nexus/plugins — Plugin Updater
 *
 * Background update poller that checks for newer versions of installed plugins
 * and supports rollback to a previous version.
 */

import { EventEmitter } from 'events';
import type { PluginRegistry } from '../registry/plugin-registry';
import type { MarketplaceClient } from '../marketplace/marketplace-client';
import type { IPluginManifest } from '../models/plugin-manifest';

export interface IUpdateCheckResult {
  pluginId: string;
  currentVersion: string;
  latestVersion: string;
  updateAvailable: boolean;
  releaseNotes?: string;
}

export type UpdaterEvents = {
  'update:available': IUpdateCheckResult;
  'update:started':   { pluginId: string; toVersion: string };
  'update:completed': { manifest: IPluginManifest; fromVersion: string };
  'update:failed':    { pluginId: string; error: string };
};

function compareSemver(a: string, b: string): number {
  const parse = (v: string) => v.replace(/^[^0-9]/, '').split('.').map(Number);
  const [aM, am, ap] = parse(a);
  const [bM, bm, bp] = parse(b);
  if (aM !== bM) return (aM ?? 0) - (bM ?? 0);
  if (am !== bm) return (am ?? 0) - (bm ?? 0);
  return (ap ?? 0) - (bp ?? 0);
}

export class PluginUpdater extends EventEmitter {
  private readonly _registry: PluginRegistry;
  private readonly _marketplace: MarketplaceClient;
  private _pollInterval?: ReturnType<typeof setInterval>;
  /** pluginId → archived manifests for rollback */
  private readonly _rollbackStore: Map<string, IPluginManifest[]> = new Map();

  constructor(registry: PluginRegistry, marketplace: MarketplaceClient) {
    super();
    this._registry = registry;
    this._marketplace = marketplace;
  }

  // ── Check for Updates ───────────────────────────────────────────────────────

  async checkAll(): Promise<IUpdateCheckResult[]> {
    const installed = this._registry.getAll();
    const results: IUpdateCheckResult[] = [];

    for (const entry of installed) {
      try {
        const remote = await this._marketplace.getPlugin(entry.manifest.id);
        const updateAvailable = compareSemver(remote.version, entry.manifest.version) > 0;
        const result: IUpdateCheckResult = {
          pluginId: entry.manifest.id,
          currentVersion: entry.manifest.version,
          latestVersion: remote.version,
          updateAvailable,
        };
        if (updateAvailable) {
          this._registry.setUpdateAvailable(entry.manifest.id, remote.version);
          this.emit('update:available', result);
        }
        results.push(result);
      } catch {
        // Skip unavailable plugins
      }
    }

    return results;
  }

  async checkPlugin(pluginId: string): Promise<IUpdateCheckResult | undefined> {
    const entry = this._registry.get(pluginId);
    if (!entry) return undefined;

    try {
      const remote = await this._marketplace.getPlugin(pluginId);
      const updateAvailable = compareSemver(remote.version, entry.manifest.version) > 0;
      return {
        pluginId,
        currentVersion: entry.manifest.version,
        latestVersion: remote.version,
        updateAvailable,
      };
    } catch {
      return undefined;
    }
  }

  // ── Update ──────────────────────────────────────────────────────────────────

  async update(pluginId: string): Promise<boolean> {
    const entry = this._registry.get(pluginId);
    if (!entry) return false;

    try {
      const remote = await this._marketplace.getPlugin(pluginId);
      if (compareSemver(remote.version, entry.manifest.version) <= 0) return false;

      this.emit('update:started', { pluginId, toVersion: remote.version });

      // Archive current manifest for rollback
      const history = this._rollbackStore.get(pluginId) ?? [];
      history.push(entry.manifest);
      this._rollbackStore.set(pluginId, history);

      // Update the registry with new version metadata
      // (actual file replacement handled by PluginInstaller in production)
      const updated = { ...entry.manifest, version: remote.version };
      this._registry.register(updated as IPluginManifest);

      this.emit('update:completed', {
        manifest: updated as IPluginManifest,
        fromVersion: entry.manifest.version,
      });
      return true;
    } catch (err) {
      this.emit('update:failed', {
        pluginId,
        error: err instanceof Error ? err.message : String(err),
      });
      return false;
    }
  }

  // ── Rollback ─────────────────────────────────────────────────────────────────

  rollback(pluginId: string): boolean {
    const history = this._rollbackStore.get(pluginId);
    if (!history || history.length === 0) return false;
    const previous = history.pop()!;
    this._registry.register(previous);
    return true;
  }

  // ── Background Polling ──────────────────────────────────────────────────────

  startPolling(intervalMs = 3_600_000): void {
    if (this._pollInterval) return;
    this._pollInterval = setInterval(() => {
      void this.checkAll();
    }, intervalMs);
  }

  stopPolling(): void {
    if (this._pollInterval) {
      clearInterval(this._pollInterval);
      this._pollInterval = undefined;
    }
  }
}
