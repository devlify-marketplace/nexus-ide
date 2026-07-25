/**
 * @nexus/cloud — Workspace Models
 */

export type WorkspaceRole =
  | 'Owner'
  | 'Administrator'
  | 'Maintainer'
  | 'Developer'
  | 'Reviewer'
  | 'Guest'
  | 'ReadOnly';

export interface CloudWorkspace {
  id: string;
  name: string;
  ownerId: string;
  teamId?: string;
  rootPath: string;
  status: 'active' | 'suspended' | 'provisioning' | 'error';
  createdAt: number;
  updatedAt: number;
  rolePermissions: Record<WorkspaceRole, string[]>;
  sizeBytes: number;
}

export interface WorkspaceTemplate {
  id: string;
  name: string;
  description: string;
  baseImage: string;
  preinstalledExtensions: string[];
  defaultSettings: Record<string, any>;
  createdAt: number;
}

export interface WorkspaceSnapshot {
  id: string;
  workspaceId: string;
  description: string;
  sizeBytes: number;
  checksum: string;
  createdAt: number;
}

export interface WorkspaceBackup {
  id: string;
  workspaceId: string;
  snapshotId: string;
  storageUrl: string;
  encrypted: boolean;
  createdAt: number;
}

export interface WorkspacePolicy {
  allowedRoles: WorkspaceRole[];
  maxStorageBytes: number;
  allowPublicSharing: boolean;
  requireMfa: boolean;
  idleTimeoutMinutes: number;
}
