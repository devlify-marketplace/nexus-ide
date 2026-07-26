#ifndef NEXUS_PERFORMANCE_MANAGER_HPP
#define NEXUS_PERFORMANCE_MANAGER_HPP

#include <string>

namespace nexus::ai {

class PerformanceManager {
public:
    static PerformanceManager& instance();

    bool initializeProfiler(const std::string& workspacePath);

private:
    PerformanceManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_PERFORMANCE_MANAGER_HPP
