/**
 * @nexus/cloud-platform — Auto Scaling Engine
 */

export class AutoScaler {
  calculateDesiredReplicas(currentReplicas: number, cpuUtilizationPct: number, targetCpuPct = 70): number {
    if (cpuUtilizationPct > targetCpuPct) {
      return Math.ceil(currentReplicas * (cpuUtilizationPct / targetCpuPct));
    }
    return currentReplicas;
  }
}
