/**
 * @nexus/cloud — Cloud Storage Service
 */

import { CloudStorageManager } from '../storage/cloud-storage-manager';
import { WorkspaceSnapshot } from '../models/workspace';

export class StorageService {
  constructor(private readonly storageManager: CloudStorageManager) {}

  async backup(workspaceId: string, sourceDir: string, passphrase?: string): Promise<string> {
    return this.storageManager.backupWorkspace(workspaceId, sourceDir, passphrase);
  }

  async restore(backupPath: string, targetDir: string, passphrase?: string): Promise<void> {
    return this.storageManager.restoreWorkspace(backupPath, targetDir, passphrase);
  }

  async snapshot(workspaceId: string, files: Map<string, Buffer>): Promise<WorkspaceSnapshot> {
    return this.storageManager.createIncrementalSnapshot(workspaceId, files);
  }

  async restoreSnapshot(snapshotId: string): Promise<Map<string, Buffer>> {
    return this.storageManager.restoreSnapshot(snapshotId);
  }
}
