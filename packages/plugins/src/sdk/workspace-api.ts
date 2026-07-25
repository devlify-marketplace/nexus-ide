/**
 * @nexus/plugins — SDK: Workspace API
 *
 * Provides plugin access to workspace structure, files, and configuration.
 */

import type { PluginPermission } from '../models/plugin-permission';
import type { PermissionEngine } from '../permissions/permission-engine';

export interface IWorkspaceFolder {
  uri: string;
  name: string;
  index: number;
}

export interface IWorkspaceAPI {
  /** Get all open workspace folders. */
  getFolders(): IWorkspaceFolder[];
  /** Get the URI of the currently active workspace. */
  getActiveFolder(): IWorkspaceFolder | undefined;
  /** Find files matching a glob pattern in the workspace. */
  findFiles(pattern: string, exclude?: string): Promise<string[]>;
  /** Read a file's text content. */
  readTextFile(uri: string): Promise<string>;
  /** Write text content to a file. */
  writeTextFile(uri: string, content: string): Promise<void>;
  /** Check if a path exists in the workspace. */
  exists(uri: string): Promise<boolean>;
}

export class WorkspaceAPIImpl implements IWorkspaceAPI {
  private readonly _pluginId: string;
  private readonly _permissions: PermissionEngine;

  constructor(pluginId: string, permissions: PermissionEngine) {
    this._pluginId = pluginId;
    this._permissions = permissions;
  }

  private _guard(permission: PluginPermission): void {
    if (!this._permissions.check(this._pluginId, permission)) {
      throw new Error(`Plugin '${this._pluginId}' lacks permission: ${permission}`);
    }
  }

  getFolders(): IWorkspaceFolder[] {
    this._guard('workspace.read');
    return []; // Resolved by the host workspace service at runtime
  }

  getActiveFolder(): IWorkspaceFolder | undefined {
    this._guard('workspace.read');
    return undefined;
  }

  async findFiles(pattern: string, _exclude?: string): Promise<string[]> {
    this._guard('workspace.read');
    void pattern;
    return [];
  }

  async readTextFile(uri: string): Promise<string> {
    this._guard('filesystem.read');
    const fs = await import('fs');
    return fs.promises.readFile(uri, 'utf-8');
  }

  async writeTextFile(uri: string, content: string): Promise<void> {
    this._guard('filesystem.write');
    const fs = await import('fs');
    await fs.promises.writeFile(uri, content, 'utf-8');
  }

  async exists(uri: string): Promise<boolean> {
    this._guard('workspace.read');
    const fs = await import('fs');
    try {
      await fs.promises.access(uri);
      return true;
    } catch {
      return false;
    }
  }
}
