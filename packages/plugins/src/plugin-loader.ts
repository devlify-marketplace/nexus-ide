/**
 * @nexus/plugins — Plugin Loader
 *
 * Handles dynamic plugin discovery, loading, activation, and teardown.
 * In Phase 1 the loader operates in-process (no sandboxing).
 * Phase N: sandbox via worker_threads or Electron utility processes.
 */

import { TypedEventEmitter, generateId } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';
import type {
  INexusPlugin,
  IPluginManifest,
  IPluginContext,
  IPluginRegistryEntry,
  IPluginStorage,
  PluginState,
} from './plugin-interfaces';

// ─── In-Memory Plugin Storage ─────────────────────────────────────────────────

class InMemoryPluginStorage implements IPluginStorage {
  private _store: Map<string, unknown> = new Map();

  get<T>(key: string): T | undefined {
    return this._store.get(key) as T | undefined;
  }

  set<T>(key: string, value: T): void {
    this._store.set(key, value);
  }

  delete(key: string): void {
    this._store.delete(key);
  }

  keys(): string[] {
    return [...this._store.keys()];
  }
}

// ─── Plugin Loader Events ─────────────────────────────────────────────────────

type PluginLoaderEvents = {
  'plugin:loaded':      IPluginRegistryEntry;
  'plugin:activated':   IPluginRegistryEntry;
  'plugin:deactivated': IPluginRegistryEntry;
  'plugin:error':       { manifest: IPluginManifest; error: Error };
};

// ─── Plugin Loader ────────────────────────────────────────────────────────────

export class PluginLoader
  extends TypedEventEmitter<PluginLoaderEvents>
  implements IDisposable
{
  private readonly _log: ILogger;
  private readonly _registry: Map<string, IPluginRegistryEntry> = new Map();

  constructor() {
    super();
    this._log = Logger.create('PluginLoader');
  }

  /**
   * Registers a plugin manifest without loading the plugin module.
   * Useful for pre-populating the registry from disk scans.
   */
  public register(manifest: IPluginManifest): void {
    if (this._registry.has(manifest.id)) {
      this._log.warn('Plugin already registered, skipping', { id: manifest.id });
      return;
    }

    const entry: IPluginRegistryEntry = {
      manifest,
      state: 'unloaded',
      installedAt: Date.now(),
    };

    this._registry.set(manifest.id, entry);
    this._log.debug('Plugin registered', { id: manifest.id, version: manifest.version });
    this.emit('plugin:loaded', entry);
  }

  /**
   * Activates a plugin by loading its module and calling activate().
   * The plugin module must be resolvable from the provided entryPath.
   */
  public async activate(pluginId: string, entryPath: string): Promise<void> {
    const entry = this._registry.get(pluginId);
    if (!entry) {
      throw new Error(`Plugin '${pluginId}' is not registered`);
    }
    if (entry.state === 'active') {
      this._log.warn('Plugin already active', { id: pluginId });
      return;
    }

    this._setEntryState(pluginId, 'loading');
    this._log.info('Activating plugin', { id: pluginId, entryPath });

    try {
      // Dynamic require — in Phase 1 plugins run in the same process
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const pluginModule = require(entryPath) as { activate?: unknown; deactivate?: unknown; default?: unknown };

      // Support both default export and named exports
      const plugin: INexusPlugin =
        (pluginModule.default as INexusPlugin | undefined) ??
        (pluginModule as unknown as INexusPlugin);

      if (typeof plugin.activate !== 'function') {
        throw new Error(`Plugin '${pluginId}' does not export an activate() function`);
      }

      // Build context
      const context: IPluginContext = {
        manifest: entry.manifest,
        subscriptions: [],
        storage: new InMemoryPluginStorage(),
      };

      await plugin.activate(context);

      entry.instance = plugin;
      entry.context = context;
      entry.enabledAt = Date.now();
      this._setEntryState(pluginId, 'active');

      this._log.info('Plugin activated successfully', { id: pluginId });
      this.emit('plugin:activated', entry);
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      entry.error = err;
      this._setEntryState(pluginId, 'error');
      this._log.error(`Plugin activation failed: ${pluginId}`, err);
      this.emit('plugin:error', { manifest: entry.manifest, error: err });
      throw err;
    }
  }

  /**
   * Deactivates a plugin, calling deactivate() and disposing all subscriptions.
   */
  public async deactivate(pluginId: string): Promise<void> {
    const entry = this._registry.get(pluginId);
    if (!entry || entry.state !== 'active') {
      return;
    }

    this._log.info('Deactivating plugin', { id: pluginId });

    try {
      if (entry.instance?.deactivate) {
        await entry.instance.deactivate();
      }
    } catch (error) {
      this._log.error(`Plugin deactivate() threw: ${pluginId}`, error);
    }

    // Dispose all registered subscriptions
    if (entry.context?.subscriptions) {
      for (const sub of entry.context.subscriptions) {
        try {
          sub.dispose();
        } catch {
          // Best-effort cleanup
        }
      }
      entry.context.subscriptions.length = 0;
    }

    entry.instance = undefined;
    entry.context = undefined;
    this._setEntryState(pluginId, 'disabled');
    this._log.info('Plugin deactivated', { id: pluginId });
    this.emit('plugin:deactivated', entry);
  }

  /**
   * Deactivates all active plugins in reverse activation order.
   */
  public async deactivateAll(): Promise<void> {
    const activeEntries = [...this._registry.values()]
      .filter((e) => e.state === 'active')
      .sort((a, b) => (b.enabledAt ?? 0) - (a.enabledAt ?? 0));

    for (const entry of activeEntries) {
      await this.deactivate(entry.manifest.id);
    }
  }

  /** Returns all registered plugin entries. */
  public getAll(): IPluginRegistryEntry[] {
    return [...this._registry.values()];
  }

  /** Returns a single plugin entry by ID. */
  public getById(id: string): IPluginRegistryEntry | undefined {
    return this._registry.get(id);
  }

  /** Returns only active plugins. */
  public getActive(): IPluginRegistryEntry[] {
    return [...this._registry.values()].filter((e) => e.state === 'active');
  }

  private _setEntryState(pluginId: string, state: PluginState): void {
    const entry = this._registry.get(pluginId);
    if (entry) {
      entry.state = state;
    }
  }

  public dispose(): void {
    // Synchronously attempt disposal (fire-and-forget for sync cleanup)
    for (const entry of [...this._registry.values()].filter((e) => e.state === 'active')) {
      entry.context?.subscriptions.forEach((s) => {
        try { s.dispose(); } catch { /* ignore */ }
      });
    }
    this._registry.clear();
    this.removeAllListeners();
  }
}
