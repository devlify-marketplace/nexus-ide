/**
 * @nexus/cloud — Presence Service
 */

import { PresenceManager } from '../presence/presence-manager';
import { PresenceState } from '../models/collaboration';

export class PresenceService {
  constructor(private readonly presenceManager: PresenceManager) {}

  update(userId: string, state: Partial<PresenceState> & { username: string }): void {
    this.presenceManager.updatePresence(userId, state);
  }

  getActiveUsers(): PresenceState[] {
    return this.presenceManager.getActivePresences();
  }

  getUser(userId: string): PresenceState | undefined {
    return this.presenceManager.getUserPresence(userId);
  }

  setOffline(userId: string): void {
    this.presenceManager.removeUser(userId);
  }

  getUserConnectionQuality(userId: string): string {
    return this.presenceManager.getConnectionQuality(userId);
  }
}
