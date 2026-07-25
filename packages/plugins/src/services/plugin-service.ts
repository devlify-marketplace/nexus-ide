/**
 * @nexus/plugins — Plugin Service
 *
 * Top-level orchestrator that wires together:
 *   - PluginRegistry
 *   - PluginRuntime
 *   - PermissionEngine
 *   - PluginInstaller
 *   - PluginUpdater
 *   - MarketplaceClient
 *   - PluginEventBus
 *   - PluginAnalytics
 *
 * This is the single entry-point for the rest of Nexus IDE to interact
 * with the plugin subsystem.
 */

import * as os from 'os';
import * as path from 'path';
import { PluginRegistry } from '../registry/plugin-registry';
import { PluginRuntime } from '../runtime/plugin-runtime';
import { PermissionEngine } from '../permissions/permission-engine';
import { PluginInstaller } from '../installer/plugin-installer';
import { PluginUpdater } from '../updater/plugin-updater';
import { MarketplaceClient } from '../marketplace/marketplace-client';
import { PluginEventBus } from '../communication/plugin-event-bus';
import { PluginAnalytics } from '../analytics/plugin-analytics';
import { ManifestValidator } from '../validator/manifest-validator';
import { SandboxContext } from '../sandbox/sandbox-context';
import type { IPluginManifest } from '../models/plugin-manifest';
import type { IInstallOptions, IInstallResult } from '../installer/plugin-installer';
import type { IPluginRegistryEntry } from '../models/plugin-events';
import type { IMarketplaceSearchParams, IMarketplaceSearchResult } from '../marketplace/marketplace-types';

export interface IPluginServiceOptions {
  /** Base directory for all plugin data (storage, registry file, install roots). */
  dataDir?: string;
  /** Marketplace API base URL. */
  marketplaceUrl?: string;
  /** Whether to poll for updates in the background. */
  autoUpdate?: boolean;
  /** Background update poll interval in ms (default 1 hour). */
  updateIntervalMs?: number;
  /** Whether to use encrypted secrets storage. */
  encryptedStorage?: boolean;
}

export class PluginService {
  readonly registry: PluginRegistry;
  readonly runtime: PluginRuntime;
  readonly permissions: PermissionEngine;
  readonly installer: PluginInstaller;
  readonly updater: PluginUpdater;
  readonly marketplace: MarketplaceClient;
  readonly events: PluginEventBus;
  readonly analytics: PluginAnalytics;
  readonly validator: ManifestValidator;
  readonly sandbox: SandboxContext;

  private readonly _options: Required<IPluginServiceOptions>;

  constructor(options: IPluginServiceOptions = {}) {
    const dataDir = options.dataDir ?? path.join(os.homedir(), '.nexus', 'plugins');

    this._options = {
      dataDir,
      marketplaceUrl: options.marketplaceUrl ?? 'https://marketplace.nexus-ide.dev/api/v1',
      autoUpdate: options.autoUpdate ?? true,
      updateIntervalMs: options.updateIntervalMs ?? 3_600_000,
      encryptedStorage: options.encryptedStorage ?? false,
    };

    // ── Instantiate all subsystems ──────────────────────────────────────────
    this.analytics   = new PluginAnalytics();
    this.events      = new PluginEventBus();
    this.permissions = new PermissionEngine();
    this.validator   = new ManifestValidator();
    this.sandbox     = new SandboxContext();

    this.registry = new PluginRegistry(
      path.join(dataDir, 'registry.json'),
    );

    this.runtime = new PluginRuntime(
      this.registry,
      this.permissions,
      this.events,
      this.analytics,
      {
        storagePath: path.join(dataDir, 'storage'),
        encryptedStorage: this._options.encryptedStorage,
      },
    );

    this.marketplace = new MarketplaceClient(this._options.marketplaceUrl);

    this.installer = new PluginInstaller(
      this.registry,
      path.join(dataDir, 'installed'),
    );

    this.updater = new PluginUpdater(this.registry, this.marketplace);

    // ── Wire up analytics from runtime events ───────────────────────────────
    this.runtime.on('plugin:activated', (entry) => {
      this.analytics.track('activate', entry.manifest.id);
    });
    this.runtime.on('plugin:deactivated', (entry) => {
      this.analytics.track('deactivate', entry.manifest.id);
    });
    this.runtime.on('plugin:error', ({ manifest, error }) => {
      this.analytics.track('error', manifest.id, { message: error.message });
    });
    this.installer.on('install:completed', (result) => {
      if (result.manifest) this.analytics.track('install', result.manifest.id);
    });
    this.installer.on('uninstall:done', ({ id }) => {
      this.analytics.track('uninstall', id);
    });
  }

  // ── Lifecycle ─────────────────────────────────────────────────────────────────

  /**
   * Start the plugin service: activate all registered plugins and optionally
   * begin background update polling.
   */
  async start(): Promise<void> {
    await this.runtime.activateAll();
    if (this._options.autoUpdate) {
      this.updater.startPolling(this._options.updateIntervalMs);
    }
  }

  /**
   * Graceful shutdown: deactivate all plugins and stop background services.
   */
  async stop(): Promise<void> {
    this.updater.stopPolling();
    await this.runtime.deactivateAll();
  }

  // ── Plugin Installation ────────────────────────────────────────────────────────

  async install(manifest: IPluginManifest, options?: IInstallOptions): Promise<IInstallResult> {
    const result = await this.installer.installFromManifest(manifest, options);
    if (result.success && result.manifest) {
      await this.runtime.activate(result.manifest.id);
    }
    return result;
  }

  async installFromPackage(packagePath: string, options?: IInstallOptions): Promise<IInstallResult> {
    const result = await this.installer.installFromPackage(packagePath, options);
    if (result.success && result.manifest) {
      await this.runtime.activate(result.manifest.id);
    }
    return result;
  }

  async uninstall(pluginId: string): Promise<boolean> {
    if (this.registry.get(pluginId)?.state === 'active') {
      await this.runtime.deactivate(pluginId);
    }
    const removed = await this.installer.uninstall(pluginId);
    this.permissions.removePlugin(pluginId);
    this.events.removePlugin(pluginId);
    if (removed) {
      this.events.emit('plugin:uninstalled', { id: pluginId }, '__service__');
    }
    return removed;
  }

  // ── Enable / Disable / Reload ──────────────────────────────────────────────────

  async enable(pluginId: string): Promise<void>  { await this.runtime.enable(pluginId); }
  async disable(pluginId: string): Promise<void> { await this.runtime.disable(pluginId); }
  async reload(pluginId: string): Promise<void>  { await this.runtime.hotReload(pluginId); }

  // ── Updates ───────────────────────────────────────────────────────────────────

  async checkUpdates(): Promise<void> {
    await this.updater.checkAll();
  }

  async update(pluginId: string): Promise<boolean> {
    const updated = await this.updater.update(pluginId);
    if (updated) {
      await this.runtime.hotReload(pluginId);
    }
    return updated;
  }

  rollback(pluginId: string): boolean { return this.updater.rollback(pluginId); }

  // ── Marketplace ───────────────────────────────────────────────────────────────

  async searchMarketplace(params: IMarketplaceSearchParams): Promise<IMarketplaceSearchResult> {
    this.analytics.track('marketplace:search', undefined, { query: params.query });
    return this.marketplace.search(params);
  }

  async installFromMarketplace(pluginId: string, options?: IInstallOptions): Promise<IInstallResult> {
    const plugin = await this.marketplace.getPlugin(pluginId);
    this.analytics.track('marketplace:view', pluginId);

    // Build a manifest from the marketplace response
    const manifest: IPluginManifest = {
      id:             plugin.id,
      name:           plugin.name,
      version:        plugin.version,
      description:    plugin.description,
      author:         plugin.author,
      license:        plugin.license,
      nexusVersion:   plugin.nexusVersion,
      categories:     plugin.categories as IPluginManifest['categories'],
      keywords:       plugin.keywords,
      main:           'dist/index.js',
      processTarget:  'main',
      homepage:       plugin.homepage,
      repository:     plugin.repository,
      downloads:      plugin.downloads,
      rating:         plugin.rating,
      ratingCount:    plugin.ratingCount,
    };

    return this.install(manifest, options);
  }

  // ── Queries ───────────────────────────────────────────────────────────────────

  getPlugin(id: string): IPluginRegistryEntry | undefined { return this.registry.get(id); }
  getActivePlugins(): IPluginRegistryEntry[] { return this.runtime.getActive(); }
  getAllPlugins(): IPluginRegistryEntry[] { return this.runtime.getAll(); }
  getAnalyticsSummary(): Record<string, number> { return this.analytics.getSummary(); }
}
