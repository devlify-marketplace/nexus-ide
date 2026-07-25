/**
 * @nexus/cloud — User Presence Manager
 *
 * Tracks active workspace participants, including voice room states, network latencies,
 * active documents, typing activity, and privacy visibility (e.g., invisible status).
 */

import { PresenceState } from '../models/collaboration';
import { CloudLogger } from '../utils/logger';

export class PresenceManager {
  private readonly _logger = new CloudLogger('PresenceManager');
  private readonly _presenceStates = new Map<string, PresenceState>(); // userId -> State

  /** Update or register a user's presence state */
  updatePresence(userId: string, update: Partial<PresenceState> & { username: string }): void {
    const existing = this._presenceStates.get(userId);

    const newState: PresenceState = {
      userId,
      username: update.username,
      status: update.status ?? existing?.status ?? 'online',
      activeFile: update.activeFile !== undefined ? update.activeFile : existing?.activeFile,
      voiceActive: update.voiceActive ?? existing?.voiceActive ?? false,
      connectionQuality: update.connectionQuality ?? existing?.connectionQuality ?? 'good',
      typingInFile: update.typingInFile !== undefined ? update.typingInFile : existing?.typingInFile,
      customStatusText: update.customStatusText ?? existing?.customStatusText,
      lastSeen: Date.now(),
    };

    this._presenceStates.set(userId, newState);
  }

  /** Retrieve the list of active user presences, filtering out invisible/offline users */
  getActivePresences(): PresenceState[] {
    const active: PresenceState[] = [];
    const timeout = 60000; // 1 minute inactivity timeout
    const now = Date.now();

    for (const state of this._presenceStates.values()) {
      // Filter out invisible status and offline statuses
      if (state.status === 'invisible' || state.status === 'offline') {
        continue;
      }

      // Check inactivity
      if (now - state.lastSeen > timeout) {
        continue;
      }

      active.push(state);
    }

    return active;
  }

  /** Get specific user presence (even if invisible, internally accessible) */
  getUserPresence(userId: string): PresenceState | undefined {
    return this._presenceStates.get(userId);
  }

  /** Mark a user as offline or remove them */
  removeUser(userId: string): void {
    const existing = this._presenceStates.get(userId);
    if (existing) {
      existing.status = 'offline';
      existing.lastSeen = Date.now();
      this._presenceStates.set(userId, existing);
      this._logger.info(`User ${userId} marked as offline`);
    }
  }

  /** Query user's network connection latency category */
  getConnectionQuality(userId: string): 'good' | 'fair' | 'poor' | 'unknown' {
    const presence = this._presenceStates.get(userId);
    if (!presence || presence.status === 'offline') return 'unknown';
    return presence.connectionQuality;
  }
}
