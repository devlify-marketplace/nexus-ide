/**
 * @nexus/plugins — SDK: Configuration API
 */

import type { PermissionEngine } from '../permissions/permission-engine';

export interface IConfigAPI {
  get<T>(key: string, defaultValue?: T): T | undefined;
  set(key: string, value: unknown): Promise<void>;
  has(key: string): boolean;
  keys(): string[];
}

export class ConfigAPIImpl implements IConfigAPI {
  private readonly _pluginId: string;
  private readonly _permissions: PermissionEngine;
  private readonly _store: Map<string, unknown> = new Map();

  constructor(pluginId: string, permissions: PermissionEngine) {
    this._pluginId = pluginId;
    this._permissions = permissions;
  }

  get<T>(key: string, defaultValue?: T): T | undefined {
    if (!this._permissions.check(this._pluginId, 'settings.read')) {
      return defaultValue;
    }
    return (this._store.get(key) as T | undefined) ?? defaultValue;
  }

  async set(key: string, value: unknown): Promise<void> {
    if (!this._permissions.check(this._pluginId, 'settings.write')) {
      throw new Error(`Plugin '${this._pluginId}' lacks permission: settings.write`);
    }
    this._store.set(key, value);
  }

  has(key: string): boolean {
    return this._store.has(key);
  }

  keys(): string[] {
    return [...this._store.keys()];
  }
}
