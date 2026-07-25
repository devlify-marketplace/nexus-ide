/**
 * @nexus/plugins — SDK Index
 *
 * Assembles all SDK namespaces into the full IPluginAPI object.
 */

export * from './workspace-api';
export * from './editor-api';
export * from './ai-api';
export * from './commands-api';
export * from './notifications-api';
export * from './config-api';
export * from './terminal-api';
export * from './git-api';

import type { PermissionEngine } from '../permissions/permission-engine';
import type { IPluginStorage } from '../storage/plugin-storage';
import type { IPluginManifest } from '../models/plugin-manifest';
import type { PluginEventBus } from '../communication/plugin-event-bus';
import { WorkspaceAPIImpl, type IWorkspaceAPI } from './workspace-api';
import { EditorAPIImpl, type IEditorAPI } from './editor-api';
import { AIAPIImpl, type IAIAPI } from './ai-api';
import { CommandsAPIImpl, type ICommandsAPI } from './commands-api';
import { NotificationsAPIImpl, type INotificationsAPI } from './notifications-api';
import { ConfigAPIImpl, type IConfigAPI } from './config-api';
import { TerminalAPIImpl, type ITerminalAPI } from './terminal-api';
import { GitAPIImpl, type IGitAPI } from './git-api';

// ─── Full Plugin API Surface ──────────────────────────────────────────────────

export interface IPluginAPI {
  readonly manifest: IPluginManifest;
  readonly workspace: IWorkspaceAPI;
  readonly editor: IEditorAPI;
  readonly ai: IAIAPI;
  readonly commands: ICommandsAPI;
  readonly notifications: INotificationsAPI;
  readonly config: IConfigAPI;
  readonly terminal: ITerminalAPI;
  readonly git: IGitAPI;
  readonly storage: IPluginStorage;
  readonly events: PluginEventBus;
  /** Disposables to clean up on deactivation. */
  readonly subscriptions: Array<{ dispose(): void }>;
}

// ─── Plugin Context (provided to activate()) ──────────────────────────────────

export interface IPluginContext {
  readonly manifest: IPluginManifest;
  readonly api: IPluginAPI;
  /** Shortcut — same as api.subscriptions */
  readonly subscriptions: Array<{ dispose(): void }>;
}

// ─── Plugin lifecycle interface ────────────────────────────────────────────────

export interface INexusPlugin {
  activate(context: IPluginContext): void | Promise<void>;
  deactivate?(): void | Promise<void>;
}

// ─── Factory ─────────────────────────────────────────────────────────────────

export function buildPluginAPI(
  manifest: IPluginManifest,
  permissions: PermissionEngine,
  storage: IPluginStorage,
  events: PluginEventBus,
): IPluginAPI {
  const subscriptions: Array<{ dispose(): void }> = [];
  return {
    manifest,
    workspace:     new WorkspaceAPIImpl(manifest.id, permissions),
    editor:        new EditorAPIImpl(manifest.id, permissions),
    ai:            new AIAPIImpl(manifest.id, permissions),
    commands:      new CommandsAPIImpl(manifest.id, permissions),
    notifications: new NotificationsAPIImpl(manifest.id, permissions),
    config:        new ConfigAPIImpl(manifest.id, permissions),
    terminal:      new TerminalAPIImpl(manifest.id, permissions),
    git:           new GitAPIImpl(manifest.id, permissions),
    storage,
    events,
    subscriptions,
  };
}
