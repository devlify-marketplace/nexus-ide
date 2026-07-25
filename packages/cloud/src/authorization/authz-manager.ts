/**
 * @nexus/cloud — Authorization Manager
 *
 * Implements Role-Based Access Control (RBAC) with support for workspace-level,
 * feature-level, and file/folder-level policy evaluations.
 */

import { WorkspaceRole } from '../models/workspace';
import { CloudLogger } from '../utils/logger';

export interface FilePermissionOverride {
  filePath: string;
  userId: string;
  allow: string[]; // ['read', 'write']
}

export class AuthzManager {
  private readonly _logger = new CloudLogger('AuthzManager');

  // Role permissions template
  private readonly _rolePermissions: Record<WorkspaceRole, string[]> = {
    Owner: ['*'],
    Administrator: [
      'workspace.read', 'workspace.write', 'workspace.delete',
      'file.read', 'file.write', 'file.delete',
      'terminal.read', 'terminal.write', 'terminal.admin',
      'debug.read', 'debug.write',
      'voice.join', 'voice.admin',
      'sharing.create', 'sharing.revoke'
    ],
    Maintainer: [
      'workspace.read', 'workspace.write',
      'file.read', 'file.write', 'file.delete',
      'terminal.read', 'terminal.write',
      'debug.read', 'debug.write',
      'voice.join',
      'sharing.create'
    ],
    Developer: [
      'workspace.read',
      'file.read', 'file.write',
      'terminal.read', 'terminal.write',
      'debug.read', 'debug.write',
      'voice.join'
    ],
    Reviewer: [
      'workspace.read',
      'file.read',
      'terminal.read',
      'debug.read',
      'voice.join'
    ],
    Guest: [
      'workspace.read',
      'file.read',
      'voice.join'
    ],
    ReadOnly: [
      'workspace.read',
      'file.read'
    ]
  };

  private readonly _fileOverrides: FilePermissionOverride[] = [];

  /** Check if a role is allowed to perform a workspace/feature action */
  checkWorkspacePermission(role: WorkspaceRole, permission: string): boolean {
    const perms = this._rolePermissions[role];
    if (!perms) return false;
    if (perms.includes('*')) return true;
    return perms.includes(permission);
  }

  /** Set file or directory level permission overrides for specific users */
  setFileOverride(filePath: string, userId: string, allow: string[]): void {
    const existing = this._fileOverrides.findIndex(
      o => o.filePath === filePath && o.userId === userId
    );
    if (existing !== -1) {
      this._fileOverrides[existing].allow = allow;
    } else {
      this._fileOverrides.push({ filePath, userId, allow });
    }
    this._logger.info(`Set file override on ${filePath} for user ${userId}: [${allow.join(', ')}]`);
  }

  /** Remove file level overrides */
  removeFileOverride(filePath: string, userId: string): void {
    const idx = this._fileOverrides.findIndex(
      o => o.filePath === filePath && o.userId === userId
    );
    if (idx !== -1) {
      this._fileOverrides.splice(idx, 1);
    }
  }

  /** Validate if a user can access a specific file */
  checkFilePermission(
    userId: string,
    role: WorkspaceRole,
    filePath: string,
    action: 'read' | 'write' | 'delete'
  ): boolean {
    // 1. Check user specific file overrides first (takes precedence)
    const override = this._fileOverrides.find(
      o => filePath.startsWith(o.filePath) && o.userId === userId
    );
    if (override) {
      return override.allow.includes(action);
    }

    // 2. Fallback to global role permissions
    const permissionMap = {
      read: 'file.read',
      write: 'file.write',
      delete: 'file.delete'
    };

    return this.checkWorkspacePermission(role, permissionMap[action]);
  }
}
