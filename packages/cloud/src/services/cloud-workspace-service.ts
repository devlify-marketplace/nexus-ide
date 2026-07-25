/**
 * @nexus/cloud — Cloud Workspace Service
 */

import { CloudWorkspaceManager } from '../workspace/workspace-manager';
import { CloudWorkspace, WorkspaceBackup, WorkspaceTemplate } from '../models/workspace';

export class CloudWorkspaceService {
  constructor(private readonly workspaceManager: CloudWorkspaceManager) {}

  async create(name: string, ownerId: string, templateId?: string, teamId?: string): Promise<CloudWorkspace> {
    return this.workspaceManager.createWorkspace(name, ownerId, templateId, teamId);
  }

  async delete(workspaceId: string): Promise<void> {
    return this.workspaceManager.deleteWorkspace(workspaceId);
  }

  async clone(workspaceId: string, newName: string, newOwnerId: string): Promise<CloudWorkspace> {
    return this.workspaceManager.cloneWorkspace(workspaceId, newName, newOwnerId);
  }

  async suspend(workspaceId: string): Promise<void> {
    return this.workspaceManager.suspendWorkspace(workspaceId);
  }

  async resume(workspaceId: string): Promise<void> {
    return this.workspaceManager.resumeWorkspace(workspaceId);
  }

  async backup(workspaceId: string, passphrase?: string): Promise<WorkspaceBackup> {
    return this.workspaceManager.createBackup(workspaceId, passphrase);
  }

  async restore(backupId: string, targetWorkspaceId: string, passphrase?: string): Promise<void> {
    return this.workspaceManager.restoreFromBackup(backupId, targetWorkspaceId, passphrase);
  }

  getWorkspaceInfo(workspaceId: string): CloudWorkspace | undefined {
    return this.workspaceManager.getWorkspace(workspaceId);
  }

  getAvailableTemplates(): WorkspaceTemplate[] {
    return this.workspaceManager.getTemplates();
  }
}
