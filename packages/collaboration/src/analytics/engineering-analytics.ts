/**
 * @nexus/collaboration — Engineering Analytics
 */

export interface DoraMetrics {
  deploymentFrequencyPerDay: number;
  leadTimeForChangesHours: number;
  meanTimeToRecoveryMinutes: number;
  changeFailureRatePct: number;
}

export class EngineeringAnalytics {
  getDoraMetrics(): DoraMetrics {
    return {
      deploymentFrequencyPerDay: 4.2,
      leadTimeForChangesHours: 1.8,
      meanTimeToRecoveryMinutes: 14,
      changeFailureRatePct: 0.02,
    };
  }
}
