/**
 * @nexus/plugins — Plugin Event Map
 *
 * Strongly-typed event definitions for the plugin system lifecycle.
 */

import type { IPluginManifest } from './plugin-manifest';

export type PluginState =
  | 'unloaded'
  | 'resolving'
  | 'loading'
  | 'activating'
  | 'active'
  | 'deactivating'
  | 'disabled'
  | 'error'
  | 'updating'
  | 'uninstalling';

export interface IPluginRegistryEntry {
  manifest: IPluginManifest;
  state: PluginState;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  instance?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  context?: any;
  error?: Error;
  installedAt: number;
  enabledAt?: number;
  installPath?: string;
  updateAvailable?: string;
}

export type PluginEventMap = {
  'plugin:registered':   IPluginRegistryEntry;
  'plugin:loaded':       IPluginRegistryEntry;
  'plugin:activating':   IPluginRegistryEntry;
  'plugin:activated':    IPluginRegistryEntry;
  'plugin:deactivating': IPluginRegistryEntry;
  'plugin:deactivated':  IPluginRegistryEntry;
  'plugin:error':        { manifest: IPluginManifest; error: Error };
  'plugin:uninstalled':  { id: string };
  'plugin:updated':      { manifest: IPluginManifest; fromVersion: string };
  'plugin:hotReloaded':  IPluginRegistryEntry;
  'plugin:permissionGranted': { pluginId: string; permission: string };
  'plugin:permissionDenied':  { pluginId: string; permission: string };
  'marketplace:installed': IPluginManifest;
  'marketplace:rated':     { pluginId: string; rating: number };
};
