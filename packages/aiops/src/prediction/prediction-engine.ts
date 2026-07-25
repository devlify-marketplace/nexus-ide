/**
 * @nexus/aiops — Prediction Engine
 */

export interface CapacityPrediction {
  metric: string;
  daysRemainingUntilThreshold: number;
  recommendedScaling: string;
}

export class PredictionEngine {
  predictCapacity(metric: string, currentUsagePercent: number, growthRatePerDayPercent: number): CapacityPrediction {
    const remaining = 100 - currentUsagePercent;
    const days = growthRatePerDayPercent > 0 ? Math.floor(remaining / growthRatePerDayPercent) : 999;

    return {
      metric,
      daysRemainingUntilThreshold: days,
      recommendedScaling: days < 7 ? 'Scale up cluster nodes immediately (+50% capacity)' : 'Capacity is sufficient',
    };
  }
}
