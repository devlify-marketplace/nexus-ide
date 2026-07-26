#ifndef NEXUS_PROFILER_ENGINE_HPP
#define NEXUS_PROFILER_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct HotPathFunction {
    std::string functionName;
    double executionTimeMs{0.0};
    double cpuPercentage{0.0};
    size_t callCount{0};
};

class ProfilerEngine {
public:
    static ProfilerEngine& instance();

    std::vector<HotPathFunction> profileHotPaths(const std::string& binaryPath);

private:
    ProfilerEngine() = default;
};

} // namespace nexus::ai

#endif // NEXUS_PROFILER_ENGINE_HPP
