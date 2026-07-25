/**
 * @nexus/ai-cloud — Global Workspace Network
 */

export interface SyncState {
  deviceId: string;
  workspaceId: string;
  lastSyncedAt: number;
  aiMemorySynced: boolean;
}

export class GlobalWorkspaceNetwork {
  private _states = new Map<string, SyncState>();

  syncDevice(deviceId: string, workspaceId: string): SyncState {
    const state: SyncState = {
      deviceId,
      workspaceId,
      lastSyncedAt: Date.now(),
      aiMemorySynced: true,
    };
    this._states.set(deviceId, state);
    return state;
  }

  getSyncStatus(deviceId: string): SyncState | undefined {
    return this._states.get(deviceId);
  }
}
