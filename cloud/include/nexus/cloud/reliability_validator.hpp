#ifndef NEXUS_RELIABILITY_VALIDATOR_HPP
#define NEXUS_RELIABILITY_VALIDATOR_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

struct ReliabilityTestResult {
    std::string subsystemName;
    size_t requestsExecuted{0};
    size_t successCount{0};
    size_t failureCount{0};
    double successRatePct{0.0};
    bool passedGate{false};   // gate: >= 99.5%
};

struct CloudReliabilityReport {
    std::vector<ReliabilityTestResult> results;
    size_t crashRecoveries{0};
    size_t connectionRecoveries{0};
    size_t syncRecoveries{0};
    bool disasterRecoveryVerified{false};
    bool allPassed{false};
};

class ReliabilityValidator {
public:
    static ReliabilityValidator& instance();

    ReliabilityTestResult testSubsystem(const std::string& name, size_t requests);
    CloudReliabilityReport runFullReliabilitySuite();

private:
    ReliabilityValidator() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_RELIABILITY_VALIDATOR_HPP
