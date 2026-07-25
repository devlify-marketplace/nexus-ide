/**
 * @nexus/cloud — Workspace Cloud Analytics
 *
 * Gathers developer activity telemetry and collaboration frequency reports.
 */

import { CloudLogger } from '../utils/logger';

export interface AnalyticsEvent {
  workspaceId: string;
  userId: string;
  eventType: 'edit_session' | 'terminal_run' | 'voice_join' | 'sync_flush';
  durationMs?: number;
  metadata?: Record<string, any>;
  timestamp: number;
}

export class AnalyticsService {
  private readonly _logger = new CloudLogger('AnalyticsService');
  private readonly _events: AnalyticsEvent[] = [];

  /** Log analytical data points */
  trackEvent(
    workspaceId: string,
    userId: string,
    eventType: AnalyticsEvent['eventType'],
    durationMs?: number,
    metadata?: Record<string, any>
  ): void {
    const event: AnalyticsEvent = {
      workspaceId,
      userId,
      eventType,
      durationMs,
      metadata,
      timestamp: Date.now(),
    };

    this._events.push(event);
    this._logger.info(`Analytics: tracked event ${eventType} for workspace ${workspaceId}`);
  }

  getWorkspaceActivity(workspaceId: string): AnalyticsEvent[] {
    return this._events.filter(e => e.workspaceId === workspaceId);
  }

  /** Compute collaboration duration metric */
  getTotalVoiceDuration(workspaceId: string): number {
    return this._events
      .filter(e => e.workspaceId === workspaceId && e.eventType === 'voice_join' && e.durationMs)
      .reduce((acc, e) => acc + (e.durationMs || 0), 0);
  }
}
