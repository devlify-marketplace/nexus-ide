#include "nexus/ai/performance/performance_manager.hpp"

namespace nexus::ai {

PerformanceManager& PerformanceManager::instance() {
    static PerformanceManager inst;
    return inst;
}

bool PerformanceManager::initializeProfiler(const std::string& workspacePath) {
    (void)workspacePath;
    return true;
}

} // namespace nexus::ai
