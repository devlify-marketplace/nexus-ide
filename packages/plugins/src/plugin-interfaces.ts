/**
 * @nexus/plugins — Plugin Interfaces
 *
 * Defines the public contract every Nexus IDE plugin must implement.
 * The plugin system is designed to be sandboxed and independently versioned.
 */

import type { IDisposable } from '@nexus/shared';

// ─── Plugin Manifest ──────────────────────────────────────────────────────────

/** The static metadata read from a plugin's package.json or plugin.json. */
export interface IPluginManifest {
  /** Unique reverse-domain plugin identifier (e.g., "com.nexus.git-lens"). */
  id: string;
  /** Display name. */
  name: string;
  /** Semver version string. */
  version: string;
  /** Short description. */
  description: string;
  /** Author name or organization. */
  author: string;
  /** License SPDX identifier. */
  license: string;
  /** Semver range of compatible Nexus IDE versions. */
  nexusVersion: string;
  /** Other plugin IDs this plugin depends on. */
  dependencies?: string[];
  /** Entry point relative to plugin root. */
  main: string;
  /** Plugin category tags. */
  categories?: PluginCategory[];
  /** Whether the plugin runs in the main process, renderer, or both. */
  processTarget: 'main' | 'renderer' | 'both';
  /** Declared capabilities/permissions the plugin needs. */
  capabilities?: PluginCapability[];
}

export type PluginCategory =
  | 'language'
  | 'theme'
  | 'formatter'
  | 'linter'
  | 'debugger'
  | 'ai'
  | 'scm'
  | 'keybindings'
  | 'snippets'
  | 'productivity'
  | 'other';

export type PluginCapability =
  | 'filesystem.read'
  | 'filesystem.write'
  | 'terminal.spawn'
  | 'network.http'
  | 'editor.commands'
  | 'editor.decorations'
  | 'workspace.state'
  | 'settings.read'
  | 'settings.write';

// ─── Plugin Activation Context ────────────────────────────────────────────────

/**
 * The context object provided to a plugin on activation.
 * Plugins must use this API to access IDE services — never import them directly.
 */
export interface IPluginContext {
  /** The plugin's own manifest. */
  readonly manifest: IPluginManifest;

  /**
   * Registers a disposable to be cleaned up when the plugin is deactivated.
   * Plugins should register all resources (listeners, processes, timers) here.
   */
  subscriptions: IDisposable[];

  /**
   * A storage area scoped to this plugin for persisting state.
   */
  storage: IPluginStorage;
}

export interface IPluginStorage {
  get<T>(key: string): T | undefined;
  set<T>(key: string, value: T): void;
  delete(key: string): void;
  keys(): string[];
}

// ─── Plugin Lifecycle ─────────────────────────────────────────────────────────

/**
 * The interface every Nexus plugin module must export as its default export
 * or as named exports `activate` / `deactivate`.
 */
export interface INexusPlugin {
  /**
   * Called when the plugin is loaded and activated.
   * This is where the plugin registers commands, providers, and listeners.
   */
  activate(context: IPluginContext): void | Promise<void>;

  /**
   * Called when the plugin is deactivated (IDE shutdown or user disable).
   * Return a promise if async cleanup is needed.
   */
  deactivate?(): void | Promise<void>;
}

// ─── Plugin Registry Entry ────────────────────────────────────────────────────

export type PluginState = 'unloaded' | 'loading' | 'active' | 'disabled' | 'error';

export interface IPluginRegistryEntry {
  manifest: IPluginManifest;
  state: PluginState;
  instance?: INexusPlugin;
  context?: IPluginContext;
  error?: Error;
  installedAt: number;
  enabledAt?: number;
}
