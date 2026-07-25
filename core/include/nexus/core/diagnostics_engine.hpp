#ifndef NEXUS_CORE_DIAGNOSTICS_ENGINE_HPP
#define NEXUS_CORE_DIAGNOSTICS_ENGINE_HPP

#include <cstdint>

namespace nexus::diagnostics {

struct SystemMetrics {
    uint64_t memoryAllocatedBytes;
    uint32_t activeThreadCount;
    double cpuUsagePercentage;
};

class DiagnosticsEngine {
public:
    static DiagnosticsEngine& instance();

    SystemMetrics captureMetrics();

private:
    DiagnosticsEngine() = default;
};

} // namespace nexus::diagnostics

#endif // NEXUS_CORE_DIAGNOSTICS_ENGINE_HPP
