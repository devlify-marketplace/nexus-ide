#ifndef NEXUS_VALIDATION_MANAGER_HPP
#define NEXUS_VALIDATION_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct CertificationStatus {
    std::string milestoneName;
    bool reliabilityPassed{false};
    bool safetyPassed{false};
    bool metricsPassed{false};
    bool regressionPassed{false};
    bool certified{false};
};

class ValidationManager {
public:
    static ValidationManager& instance();

    bool initializeValidationSuite(const std::string& workspacePath);
    CertificationStatus certifyMilestone(const std::string& milestoneName);
    std::vector<CertificationStatus> certifyAllSubsystems();

private:
    ValidationManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_VALIDATION_MANAGER_HPP
