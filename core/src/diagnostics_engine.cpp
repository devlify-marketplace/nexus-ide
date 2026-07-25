#include "nexus/core/diagnostics_engine.hpp"

namespace nexus::diagnostics {

DiagnosticsEngine& DiagnosticsEngine::instance() {
    static DiagnosticsEngine inst;
    return inst;
}

SystemMetrics DiagnosticsEngine::captureMetrics() {
    return SystemMetrics{
        .memoryAllocatedBytes = 1024 * 1024 * 32, // 32MB idle footprint
        .activeThreadCount = 4,
        .cpuUsagePercentage = 0.5
    };
}

} // namespace nexus::diagnostics
