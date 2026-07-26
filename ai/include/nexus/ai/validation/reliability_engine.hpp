#ifndef NEXUS_RELIABILITY_ENGINE_HPP
#define NEXUS_RELIABILITY_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct ReliabilityResult {
    std::string subsystemName;
    size_t requestsExecuted{0};
    size_t successCount{0};
    size_t failureCount{0};
    double successRatePct{0.0};
    double avgLatencyMs{0.0};
    bool passedReliabilityGate{false};
};

class ReliabilityEngine {
public:
    static ReliabilityEngine& instance();

    ReliabilityResult runReliabilityTest(const std::string& subsystemName,
                                          size_t requestCount = 1000);
    std::vector<ReliabilityResult> runFullSuiteReliability();

private:
    ReliabilityEngine() = default;
};

} // namespace nexus::ai

#endif // NEXUS_RELIABILITY_ENGINE_HPP
