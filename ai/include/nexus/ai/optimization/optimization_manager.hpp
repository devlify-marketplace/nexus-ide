#ifndef NEXUS_OPTIMIZATION_MANAGER_HPP
#define NEXUS_OPTIMIZATION_MANAGER_HPP

#include <string>

namespace nexus::ai {

struct OptimizationReport {
    double firstTokenLatencyMs{0.0};
    double tokensPerSecond{0.0};
    size_t memoryFootprintMiB{0};
    double cpuUsagePct{0.0};
    double gpuUsagePct{0.0};
    std::string recommendedConfig;
};

class OptimizationManager {
public:
    static OptimizationManager& instance();

    bool initializeOptimization(const std::string& modelName);
    OptimizationReport runBenchmark(const std::string& modelName);

private:
    OptimizationManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_OPTIMIZATION_MANAGER_HPP
