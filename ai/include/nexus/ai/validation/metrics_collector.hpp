#ifndef NEXUS_METRICS_COLLECTOR_HPP
#define NEXUS_METRICS_COLLECTOR_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct SystemMetricSnapshot {
    double inferenceLatencyMs{0.0};
    double memoryUsageMiB{0.0};
    double cpuUsagePct{0.0};
    double gpuUtilizationPct{0.0};
    double agentSuccessRatePct{0.0};
    double workflowSuccessRatePct{0.0};
    size_t crashCount{0};
    size_t recoverySuccessCount{0};
};

class MetricsCollector {
public:
    static MetricsCollector& instance();

    SystemMetricSnapshot collectSnapshot();
    bool exportMetricsReport(const std::string& outputPath);

private:
    MetricsCollector() = default;
};

} // namespace nexus::ai

#endif // NEXUS_METRICS_COLLECTOR_HPP
