/**
 * @nexus/cloud — Cloud Workspace Manager
 *
 * Coordinates creation, deletions, cloning, imports/exports, suspension,
 * and restoration of workspaces, templates, and point-in-time snapshots.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { CloudLogger } from '../utils/logger';
import { CloudStorageManager } from '../storage/cloud-storage-manager';
import {
  CloudWorkspace,
  WorkspaceTemplate,
  WorkspaceSnapshot,
  WorkspaceBackup,
  WorkspaceRole,
} from '../models/workspace';

export class CloudWorkspaceManager {
  private readonly _logger = new CloudLogger('CloudWorkspaceManager');
  private readonly _workspaces = new Map<string, CloudWorkspace>();
  private readonly _templates = new Map<string, WorkspaceTemplate>();
  private readonly _backups = new Map<string, WorkspaceBackup>();

  constructor(
    private readonly rootWorkspacesDir: string,
    private readonly storageManager: CloudStorageManager
  ) {
    if (!fs.existsSync(rootWorkspacesDir)) {
      fs.mkdirSync(rootWorkspacesDir, { recursive: true });
    }
    this._initializeDefaultTemplates();
  }

  /** Create a new cloud workspace */
  async createWorkspace(
    name: string,
    ownerId: string,
    templateId?: string,
    teamId?: string
  ): Promise<CloudWorkspace> {
    const workspaceId = `ws-${crypto.randomBytes(4).toString('hex')}`;
    const workspacePath = path.join(this.rootWorkspacesDir, workspaceId);

    if (!fs.existsSync(workspacePath)) {
      fs.mkdirSync(workspacePath, { recursive: true });
    }

    // Default policy roles permissions mapping
    const defaultPermissions: Record<WorkspaceRole, string[]> = {
      Owner: ['*'],
      Administrator: ['workspace.read', 'workspace.write', 'file.read', 'file.write', 'terminal.read', 'terminal.write'],
      Maintainer: ['workspace.read', 'workspace.write', 'file.read', 'file.write', 'terminal.read', 'terminal.write'],
      Developer: ['workspace.read', 'file.read', 'file.write', 'terminal.read', 'terminal.write'],
      Reviewer: ['workspace.read', 'file.read'],
      Guest: ['workspace.read', 'file.read'],
      ReadOnly: ['workspace.read', 'file.read'],
    };

    // Apply template settings/files if templateId is specified
    if (templateId) {
      const template = this._templates.get(templateId);
      if (template) {
        fs.writeFileSync(
          path.join(workspacePath, 'settings.json'),
          JSON.stringify(template.defaultSettings, null, 2)
        );
        fs.writeFileSync(
          path.join(workspacePath, 'README.md'),
          `# ${name}\nCreated from template: ${template.name}`
        );
      }
    }

    const workspace: CloudWorkspace = {
      id: workspaceId,
      name,
      ownerId,
      teamId,
      rootPath: workspacePath,
      status: 'active',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      rolePermissions: defaultPermissions,
      sizeBytes: 1024, // initial stub size
    };

    this._workspaces.set(workspaceId, workspace);
    this._logger.info(`Workspace ${workspaceId} created for owner ${ownerId}`);
    return workspace;
  }

  /** Delete workspace and clean up its filesystem contents */
  async deleteWorkspace(workspaceId: string): Promise<void> {
    const ws = this._workspaces.get(workspaceId);
    if (!ws) {
      throw new Error(`Workspace ${workspaceId} not found`);
    }

    if (fs.existsSync(ws.rootPath)) {
      fs.rmSync(ws.rootPath, { recursive: true, force: true });
    }

    this._workspaces.delete(workspaceId);
    this._logger.info(`Workspace ${workspaceId} deleted`);
  }

  /** Clone an existing workspace */
  async cloneWorkspace(workspaceId: string, newName: string, newOwnerId: string): Promise<CloudWorkspace> {
    const sourceWs = this._workspaces.get(workspaceId);
    if (!sourceWs) {
      throw new Error(`Source workspace ${workspaceId} not found`);
    }

    const cloneWs = await this.createWorkspace(newName, newOwnerId, undefined, sourceWs.teamId);

    // Recursively copy source workspace files to cloned workspace path
    const copyRecursive = (src: string, dest: string) => {
      const entries = fs.readdirSync(src, { withFileTypes: true });
      for (const entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);
        if (entry.isDirectory()) {
          fs.mkdirSync(destPath, { recursive: true });
          copyRecursive(srcPath, destPath);
        } else {
          fs.copyFileSync(srcPath, destPath);
        }
      }
    };

    if (fs.existsSync(sourceWs.rootPath)) {
      copyRecursive(sourceWs.rootPath, cloneWs.rootPath);
    }

    this._logger.info(`Workspace ${workspaceId} cloned to ${cloneWs.id}`);
    return cloneWs;
  }

  /** Suspend a running workspace (saves snapshot, clean directory contents optional) */
  async suspendWorkspace(workspaceId: string): Promise<void> {
    const ws = this._workspaces.get(workspaceId);
    if (!ws) throw new Error(`Workspace ${workspaceId} not found`);

    if (ws.status === 'suspended') return;

    // Backup current files automatically before suspension
    await this.storageManager.backupWorkspace(workspaceId, ws.rootPath);
    ws.status = 'suspended';
    ws.updatedAt = Date.now();
    this._workspaces.set(workspaceId, ws);

    this._logger.info(`Workspace ${workspaceId} suspended`);
  }

  /** Resume a suspended workspace */
  async resumeWorkspace(workspaceId: string): Promise<void> {
    const ws = this._workspaces.get(workspaceId);
    if (!ws) throw new Error(`Workspace ${workspaceId} not found`);

    if (ws.status === 'active') return;

    ws.status = 'active';
    ws.updatedAt = Date.now();
    this._workspaces.set(workspaceId, ws);

    this._logger.info(`Workspace ${workspaceId} resumed`);
  }

  /** Backup workspace data using the storage manager */
  async createBackup(workspaceId: string, passphrase?: string): Promise<WorkspaceBackup> {
    const ws = this._workspaces.get(workspaceId);
    if (!ws) throw new Error(`Workspace ${workspaceId} not found`);

    const backupFile = await this.storageManager.backupWorkspace(workspaceId, ws.rootPath, passphrase);
    const backupId = `back-${crypto.randomBytes(4).toString('hex')}`;

    const backup: WorkspaceBackup = {
      id: backupId,
      workspaceId,
      snapshotId: 'latest',
      storageUrl: backupFile,
      encrypted: !!passphrase,
      createdAt: Date.now(),
    };

    this._backups.set(backupId, backup);
    return backup;
  }

  /** Restore workspace from backup */
  async restoreFromBackup(backupId: string, targetWorkspaceId: string, passphrase?: string): Promise<void> {
    const backup = this._backups.get(backupId);
    if (!backup) throw new Error(`Backup ${backupId} not found`);

    const ws = this._workspaces.get(targetWorkspaceId);
    if (!ws) throw new Error(`Workspace ${targetWorkspaceId} not found`);

    await this.storageManager.restoreWorkspace(backup.storageUrl, ws.rootPath, passphrase);
    this._logger.info(`Workspace ${targetWorkspaceId} restored from backup ${backupId}`);
  }

  /** Retrieve workspace details */
  getWorkspace(workspaceId: string): CloudWorkspace | undefined {
    return this._workspaces.get(workspaceId);
  }

  /** Templates registry */
  getTemplates(): WorkspaceTemplate[] {
    return Array.from(this._templates.values());
  }

  private _initializeDefaultTemplates(): void {
    const templates: WorkspaceTemplate[] = [
      {
        id: 'tmpl-node',
        name: 'Node.js Developer Space',
        description: 'Complete workspace equipped with Node.js LTS, npm, and Jest preconfigured.',
        baseImage: 'node:20-alpine',
        preinstalledExtensions: ['dbaeumer.vscode-eslint', 'esbenp.prettier-vscode'],
        defaultSettings: { 'editor.tabSize': 2, 'editor.formatOnSave': true },
        createdAt: Date.now(),
      },
      {
        id: 'tmpl-python',
        name: 'Python Data Science Space',
        description: 'Workspace packed with Python 3.11, pip, pipenv, and scientific packages.',
        baseImage: 'python:3.11-slim',
        preinstalledExtensions: ['ms-python.python', 'ms-toolsai.jupyter'],
        defaultSettings: { 'editor.tabSize': 4, 'editor.formatOnSave': true },
        createdAt: Date.now(),
      },
    ];

    templates.forEach(t => this._templates.set(t.id, t));
  }
}
