#ifndef NEXUS_ENTERPRISE_RELIABILITY_MANAGER_HPP
#define NEXUS_ENTERPRISE_RELIABILITY_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::enterprise::certification {

struct EnterpriseReliabilityResult {
    std::string scenario;
    int requestsExecuted{0};
    int successCount{0};
    double successRatePct{0.0};
    bool passedGate{false};   // gate: >= 99.5%
};

struct EnterpriseCompatibilityResult {
    std::string component;
    std::string layer;        // "RBAC", "DevOps", "Security", etc.
    bool compatible{true};
};

struct EnterpriseReliabilityReport {
    std::vector<EnterpriseReliabilityResult> reliabilityResults;
    std::vector<EnterpriseCompatibilityResult> compatibilityResults;
    bool allReliabilityPassed{false};
    bool allCompatibilityPassed{false};
};

class EnterpriseReliabilityManager {
public:
    static EnterpriseReliabilityManager& instance();
    EnterpriseReliabilityReport runFullSuite();

private:
    EnterpriseReliabilityManager() = default;
    EnterpriseReliabilityResult testScenario(const std::string& name, int requests);
};

} // namespace nexus::enterprise::certification

#endif // NEXUS_ENTERPRISE_RELIABILITY_MANAGER_HPP
