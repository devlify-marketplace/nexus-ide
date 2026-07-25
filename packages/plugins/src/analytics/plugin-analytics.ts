/**
 * @nexus/plugins — Plugin Analytics
 *
 * Tracks install events, activation/crash telemetry, and performance metrics.
 * Privacy-safe: no PII, only aggregate anonymous data.
 */

export interface IPluginAnalyticsEvent {
  type:
    | 'install'
    | 'uninstall'
    | 'activate'
    | 'deactivate'
    | 'error'
    | 'crash'
    | 'update'
    | 'permission:granted'
    | 'permission:denied'
    | 'marketplace:search'
    | 'marketplace:view';
  pluginId?: string;
  data?: Record<string, unknown>;
  timestamp: number;
  sessionId: string;
}

export class PluginAnalytics {
  private readonly _sessionId: string;
  private readonly _events: IPluginAnalyticsEvent[] = [];
  private readonly _maxEvents = 10_000;

  constructor() {
    this._sessionId = Math.random().toString(36).slice(2);
  }

  track(type: IPluginAnalyticsEvent['type'], pluginId?: string, data?: Record<string, unknown>): void {
    const event: IPluginAnalyticsEvent = {
      type, pluginId, data, timestamp: Date.now(), sessionId: this._sessionId,
    };
    this._events.push(event);
    if (this._events.length > this._maxEvents) {
      this._events.splice(0, 100);
    }
  }

  getEvents(type?: IPluginAnalyticsEvent['type']): IPluginAnalyticsEvent[] {
    if (!type) return [...this._events];
    return this._events.filter(e => e.type === type);
  }

  getSummary(): Record<string, number> {
    const summary: Record<string, number> = {};
    for (const evt of this._events) {
      summary[evt.type] = (summary[evt.type] ?? 0) + 1;
    }
    return summary;
  }

  getPluginStats(pluginId: string): Record<string, number> {
    const summary: Record<string, number> = {};
    for (const evt of this._events.filter(e => e.pluginId === pluginId)) {
      summary[evt.type] = (summary[evt.type] ?? 0) + 1;
    }
    return summary;
  }

  clear(): void {
    this._events.length = 0;
  }
}
