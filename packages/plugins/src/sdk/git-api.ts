/**
 * @nexus/plugins — SDK: Git API
 */

import type { PermissionEngine } from '../permissions/permission-engine';

export interface IGitStatus {
  staged: string[];
  unstaged: string[];
  untracked: string[];
  branch: string;
}

export interface IGitAPI {
  getStatus(workspaceUri: string): Promise<IGitStatus>;
  getDiff(uri: string): Promise<string>;
  commit(message: string): Promise<void>;
  push(remote?: string, branch?: string): Promise<void>;
}

export class GitAPIImpl implements IGitAPI {
  private readonly _pluginId: string;
  private readonly _permissions: PermissionEngine;

  constructor(pluginId: string, permissions: PermissionEngine) {
    this._pluginId = pluginId;
    this._permissions = permissions;
  }

  async getStatus(_workspaceUri: string): Promise<IGitStatus> {
    if (!this._permissions.check(this._pluginId, 'git.read')) {
      throw new Error(`Plugin '${this._pluginId}' lacks permission: git.read`);
    }
    return { staged: [], unstaged: [], untracked: [], branch: 'main' };
  }

  async getDiff(_uri: string): Promise<string> {
    if (!this._permissions.check(this._pluginId, 'git.read')) {
      throw new Error(`Plugin '${this._pluginId}' lacks permission: git.read`);
    }
    return '';
  }

  async commit(_message: string): Promise<void> {
    if (!this._permissions.check(this._pluginId, 'git.write')) {
      throw new Error(`Plugin '${this._pluginId}' lacks permission: git.write`);
    }
  }

  async push(_remote?: string, _branch?: string): Promise<void> {
    if (!this._permissions.check(this._pluginId, 'git.write')) {
      throw new Error(`Plugin '${this._pluginId}' lacks permission: git.write`);
    }
  }
}
