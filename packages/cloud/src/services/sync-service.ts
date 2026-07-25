/**
 * @nexus/cloud — Synchronization Service
 */

import { SyncManager, SyncState, SyncOp } from '../sync/sync-manager';

export class SynchronizationService {
  constructor(private readonly syncManager: SyncManager) {}

  updateSetting(key: string, value: any, clientId: string): void {
    this.syncManager.updateSetting(key, value, clientId);
  }

  getSettings(): Record<string, any> {
    return this.syncManager.getSettings();
  }

  updateFile(filePath: string, content: string): void {
    this.syncManager.updateFile(filePath, content);
  }

  getFileContent(filePath: string): string | undefined {
    return this.syncManager.getFileContent(filePath);
  }

  getTheme(): string {
    return this.syncManager.getTheme();
  }

  setTheme(theme: string): void {
    this.syncManager.setTheme(theme);
  }

  setOnlineStatus(online: boolean, serverState?: Partial<SyncState>): void {
    this.syncManager.setOnline(online, serverState);
  }

  getOfflineQueue(): SyncOp[] {
    return this.syncManager.getOfflineQueue();
  }

  isOnline(): boolean {
    return this.syncManager.isOnline;
  }
}
