/**
 * @nexus/database — Backup Service
 */

export class BackupService {
  createBackup(databaseName: string, type: 'full' | 'incremental'): { backupId: string; sizeBytes: number } {
    return {
      backupId: `bak-${Date.now()}`,
      sizeBytes: type === 'full' ? 512 * 1024 * 1024 : 12 * 1024 * 1024,
    };
  }
}
