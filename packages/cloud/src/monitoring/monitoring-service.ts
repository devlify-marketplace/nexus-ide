/**
 * @nexus/cloud — Workspace Resource Monitor
 *
 * Implements workspace telemetry (CPU load, memory footprints, disk pools)
 * and fires alert thresholds.
 */

import { CloudLogger } from '../utils/logger';

export interface ResourceUsage {
  cpuPercentage: number;
  memoryMb: number;
  diskGb: number;
}

export interface WorkspaceAlert {
  id: string;
  workspaceId: string;
  metric: 'cpu' | 'memory' | 'disk';
  value: number;
  threshold: number;
  severity: 'warning' | 'critical';
  timestamp: number;
}

export class MonitoringService {
  private readonly _logger = new CloudLogger('MonitoringService');
  private readonly _metrics = new Map<string, ResourceUsage>();
  private readonly _alerts: WorkspaceAlert[] = [];

  /** Record current resource utilization metrics for a workspace */
  recordMetrics(workspaceId: string, usage: ResourceUsage): void {
    this._metrics.set(workspaceId, usage);
    this._logger.debug(`Metrics stored for ${workspaceId}: CPU=${usage.cpuPercentage}%, MEM=${usage.memoryMb}MB`);

    // Check alerting thresholds
    if (usage.cpuPercentage > 90) {
      this._triggerAlert(workspaceId, 'cpu', usage.cpuPercentage, 90, 'critical');
    } else if (usage.cpuPercentage > 75) {
      this._triggerAlert(workspaceId, 'cpu', usage.cpuPercentage, 75, 'warning');
    }

    if (usage.memoryMb > 4096) {
      // 4GB threshold
      this._triggerAlert(workspaceId, 'memory', usage.memoryMb, 4096, 'critical');
    }
  }

  getMetrics(workspaceId: string): ResourceUsage | undefined {
    return this._metrics.get(workspaceId);
  }

  getAlerts(workspaceId: string): WorkspaceAlert[] {
    return this._alerts.filter(a => a.workspaceId === workspaceId);
  }

  private _triggerAlert(
    workspaceId: string,
    metric: WorkspaceAlert['metric'],
    value: number,
    threshold: number,
    severity: WorkspaceAlert['severity']
  ): void {
    const alert: WorkspaceAlert = {
      id: `alert-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      workspaceId,
      metric,
      value,
      threshold,
      severity,
      timestamp: Date.now(),
    };

    this._alerts.push(alert);
    this._logger.warn(
      `ALERT fired on ${workspaceId}: Metric ${metric} reached ${value} (Threshold: ${threshold})`
    );
  }
}
