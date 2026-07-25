/**
 * @nexus/aiops — Anomaly Detector
 */

export interface Anomaly {
  metric: string;
  value: number;
  expectedRange: [number, number];
  zScore: number;
  isAnomaly: boolean;
}

export class AnomalyDetector {
  analyzeMetric(metricName: string, value: number, history: number[]): Anomaly {
    if (history.length === 0) {
      return { metric: metricName, value, expectedRange: [value, value], zScore: 0, isAnomaly: false };
    }
    const mean = history.reduce((a, b) => a + b, 0) / history.length;
    const stdDev = Math.sqrt(history.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / history.length) || 1;
    const zScore = (value - mean) / stdDev;

    return {
      metric: metricName,
      value,
      expectedRange: [mean - 2 * stdDev, mean + 2 * stdDev],
      zScore,
      isAnomaly: Math.abs(zScore) > 2.5,
    };
  }
}
