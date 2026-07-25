/**
 * @nexus/plugins — Plugin Runtime
 *
 * The central engine responsible for:
 *   - Loading, activating, deactivating, and hot-reloading plugins
 *   - Enforcing dependency activation order
 *   - Sandboxed module loading
 *   - Lifecycle event emission
 *   - Resource cleanup on deactivation
 */

import { EventEmitter } from 'events';
import type { IPluginManifest } from '../models/plugin-manifest';
import type { IPluginRegistryEntry, PluginEventMap } from '../models/plugin-events';
import { PluginRegistry } from '../registry/plugin-registry';
import { ModuleLoader } from '../loader/module-loader';
import { PermissionEngine } from '../permissions/permission-engine';
import { PluginEventBus } from '../communication/plugin-event-bus';
import { PluginAnalytics } from '../analytics/plugin-analytics';
import { DependencyResolver } from '../lifecycle/dependency-resolver';
import { EncryptedPluginStorage, PersistentPluginStorage, MemoryPluginStorage } from '../storage/plugin-storage';
import { buildPluginAPI, type IPluginContext, type INexusPlugin } from '../sdk/index';

export interface IPluginRuntimeOptions {
  /** Root directory for plugin-scoped persistent storage. */
  storagePath?: string;
  /** Whether to use encrypted secrets storage. */
  encryptedStorage?: boolean;
  /** Maximum activation time in ms before a plugin is considered failed. */
  activationTimeoutMs?: number;
}

export class PluginRuntime extends EventEmitter {
  private readonly _registry: PluginRegistry;
  private readonly _loader: ModuleLoader;
  private readonly _permissions: PermissionEngine;
  private readonly _events: PluginEventBus;
  private readonly _analytics: PluginAnalytics;
  private readonly _resolver: DependencyResolver;
  private readonly _options: Required<IPluginRuntimeOptions>;

  /** Track activation timestamps for ordering deactivation in reverse. */
  private readonly _activationOrder: string[] = [];

  constructor(
    registry: PluginRegistry,
    permissions: PermissionEngine,
    events: PluginEventBus,
    analytics: PluginAnalytics,
    options: IPluginRuntimeOptions = {},
  ) {
    super();
    this._registry = registry;
    this._permissions = permissions;
    this._events = events;
    this._analytics = analytics;
    this._loader = new ModuleLoader();
    this._resolver = new DependencyResolver();
    this._options = {
      storagePath: options.storagePath ?? '',
      encryptedStorage: options.encryptedStorage ?? false,
      activationTimeoutMs: options.activationTimeoutMs ?? 10_000,
    };
  }

  // ── Activation ───────────────────────────────────────────────────────────────

  /**
   * Activate a single plugin by ID.
   * Loads the module, builds the plugin API context, calls activate().
   */
  async activate(pluginId: string): Promise<void> {
    const entry = this._registry.get(pluginId);
    if (!entry) throw new Error(`Plugin '${pluginId}' is not in the registry`);
    if (entry.state === 'active') return;

    this._registry.setState(pluginId, 'activating');
    this.emit('plugin:activating', entry);
    this._analytics.track('activate', pluginId);

    try {
      const manifest = entry.manifest;
      const installPath = entry.installPath ?? '';

      // Evaluate + auto-grant safe permissions
      if (manifest.permissions?.length) {
        this._permissions.evaluate(pluginId, manifest.permissions);
      }

      // Resolve entry point
      const entryPath = installPath
        ? `${installPath}/${manifest.main}`
        : manifest.main;

      // Load the module
      const { exports: pluginModule } = this._loader.load(entryPath);
      const plugin: INexusPlugin =
        (pluginModule.default as INexusPlugin | undefined) ??
        (pluginModule as INexusPlugin);

      if (typeof plugin.activate !== 'function') {
        throw new Error(`Plugin '${pluginId}' does not export an activate() function`);
      }

      // Build storage
      const storage = this._buildStorage(pluginId);

      // Build full API
      const api = buildPluginAPI(manifest, this._permissions, storage, this._events);

      // Build context
      const context: IPluginContext = { manifest, api, subscriptions: api.subscriptions };

      // Activate with timeout guard
      await this._withTimeout(plugin.activate(context), this._options.activationTimeoutMs, pluginId);

      // Store instance on registry entry
      entry.instance = plugin;
      entry.context = context;
      entry.enabledAt = Date.now();

      this._registry.setState(pluginId, 'active');
      this._activationOrder.push(pluginId);

      this.emit('plugin:activated', entry);
      this._events.emit('plugin:activated', entry, '__runtime__');
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      entry.error = err;
      this._registry.setState(pluginId, 'error');
      this._analytics.track('error', pluginId, { message: err.message });
      this.emit('plugin:error', { manifest: entry.manifest, error: err });
      throw err;
    }
  }

  /**
   * Activate all registered plugins in dependency-resolved order.
   * Skips disabled plugins; logs but does not throw on individual failures.
   */
  async activateAll(): Promise<{ succeeded: string[]; failed: string[] }> {
    const all = this._registry.getAll();
    const manifests = all.map(e => e.manifest);
    const { order, missing, circular } = this._resolver.resolve(manifests);

    if (missing.length > 0) {
      missing.forEach(m => console.warn(`[PluginRuntime] Dependency warning: ${m}`));
    }
    if (circular.length > 0) {
      console.error(`[PluginRuntime] Circular dependencies detected:`, circular);
    }

    const succeeded: string[] = [];
    const failed: string[] = [];

    for (const id of order) {
      const entry = this._registry.get(id);
      if (!entry || entry.state === 'disabled') continue;
      try {
        await this.activate(id);
        succeeded.push(id);
      } catch {
        failed.push(id);
      }
    }

    return { succeeded, failed };
  }

  // ── Deactivation ─────────────────────────────────────────────────────────────

  /**
   * Deactivate a single plugin: call deactivate(), dispose subscriptions.
   */
  async deactivate(pluginId: string): Promise<void> {
    const entry = this._registry.get(pluginId);
    if (!entry || entry.state !== 'active') return;

    this._registry.setState(pluginId, 'deactivating');
    this.emit('plugin:deactivating', entry);

    try {
      const plugin = entry.instance as INexusPlugin | undefined;
      if (plugin?.deactivate) {
        await plugin.deactivate();
      }
    } catch (err) {
      console.error(`[PluginRuntime] deactivate() threw for '${pluginId}':`, err);
    }

    // Dispose all subscriptions
    const ctx = entry.context as IPluginContext | undefined;
    if (ctx?.subscriptions) {
      for (const sub of ctx.subscriptions) {
        try { sub.dispose(); } catch { /* best-effort */ }
      }
      ctx.subscriptions.length = 0;
    }

    // Remove plugin's event bus handlers
    this._events.removePlugin(pluginId);

    entry.instance = undefined;
    entry.context = undefined;
    this._registry.setState(pluginId, 'disabled');
    this._activationOrder.splice(this._activationOrder.indexOf(pluginId), 1);

    this._analytics.track('deactivate', pluginId);
    this.emit('plugin:deactivated', entry);
    this._events.emit('plugin:deactivated', entry, '__runtime__');
  }

  /**
   * Deactivate all active plugins in reverse activation order.
   */
  async deactivateAll(): Promise<void> {
    const reverseOrder = [...this._activationOrder].reverse();
    for (const id of reverseOrder) {
      await this.deactivate(id);
    }
  }

  // ── Hot Reload ────────────────────────────────────────────────────────────────

  /**
   * Hot-reload a plugin without restarting Nexus IDE.
   * Deactivates the current instance, clears the module cache, and re-activates.
   */
  async hotReload(pluginId: string): Promise<void> {
    const entry = this._registry.get(pluginId);
    if (!entry) throw new Error(`Plugin '${pluginId}' is not registered`);

    console.info(`[PluginRuntime] Hot-reloading '${pluginId}'...`);

    if (entry.state === 'active') {
      await this.deactivate(pluginId);
    }

    // Reset to unloaded so activate() will proceed
    this._registry.setState(pluginId, 'unloaded');
    await this.activate(pluginId);

    const reloaded = this._registry.get(pluginId)!;
    this.emit('plugin:hotReloaded', reloaded);
    this._events.emit('plugin:hotReloaded', reloaded, '__runtime__');
  }

  // ── Enable / Disable ──────────────────────────────────────────────────────────

  async enable(pluginId: string): Promise<void> {
    const entry = this._registry.get(pluginId);
    if (!entry) throw new Error(`Plugin '${pluginId}' not found`);
    this._registry.setState(pluginId, 'unloaded');
    await this.activate(pluginId);
  }

  async disable(pluginId: string): Promise<void> {
    await this.deactivate(pluginId);
    this._registry.setState(pluginId, 'disabled');
  }

  // ── Queries ───────────────────────────────────────────────────────────────────

  getActive(): IPluginRegistryEntry[] {
    return this._registry.getByState('active');
  }

  getAll(): IPluginRegistryEntry[] {
    return this._registry.getAll();
  }

  // ── Internal ──────────────────────────────────────────────────────────────────

  private _buildStorage(pluginId: string) {
    if (!this._options.storagePath) return new MemoryPluginStorage();
    if (this._options.encryptedStorage) {
      return new EncryptedPluginStorage(this._options.storagePath, pluginId);
    }
    return new PersistentPluginStorage(this._options.storagePath, pluginId);
  }

  private _withTimeout<T>(
    promise: Promise<T> | void,
    ms: number,
    pluginId: string,
  ): Promise<T | void> {
    if (!promise) return Promise.resolve();
    const timeout = new Promise<never>((_, rej) =>
      setTimeout(
        () => rej(new Error(`Plugin '${pluginId}' activation timed out after ${ms}ms`)),
        ms,
      ),
    );
    return Promise.race([promise, timeout]);
  }

  // Keep EventEmitter strongly-typed via overloads
  override emit<K extends keyof PluginEventMap>(event: K, ...args: [PluginEventMap[K]]): boolean {
    return super.emit(event, ...args);
  }
}
