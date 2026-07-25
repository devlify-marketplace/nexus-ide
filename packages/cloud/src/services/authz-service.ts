/**
 * @nexus/cloud — Authorization Service
 */

import { AuthzManager } from '../authorization/authz-manager';
import { WorkspaceRole } from '../models/workspace';

export class AuthorizationService {
  constructor(private readonly authzManager: AuthzManager) {}

  canPerformAction(role: WorkspaceRole, permission: string): boolean {
    return this.authzManager.checkWorkspacePermission(role, permission);
  }

  setFileOverride(filePath: string, userId: string, allowActions: string[]): void {
    this.authzManager.setFileOverride(filePath, userId, allowActions);
  }

  canAccessFile(
    userId: string,
    role: WorkspaceRole,
    filePath: string,
    action: 'read' | 'write' | 'delete'
  ): boolean {
    return this.authzManager.checkFilePermission(userId, role, filePath, action);
  }
}
