#ifndef NEXUS_ENTERPRISE_VALIDATION_ENGINE_HPP
#define NEXUS_ENTERPRISE_VALIDATION_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::enterprise::certification {

struct SubsystemValidationResult {
    std::string subsystem;
    std::string milestone;   // "M186" | "M187" | "M188" | "M189"
    std::string layer;       // "Foundation" | "Security" | "DevOps" | "Analytics"
    bool passed{true};
    std::string detail;
};

struct PlatformValidationReport {
    std::string orgId;
    std::vector<SubsystemValidationResult> results;
    int totalSubsystems{0};
    int passedSubsystems{0};
    bool fullyValidated{false};
};

class EnterpriseValidationEngine {
public:
    static EnterpriseValidationEngine& instance();

    SubsystemValidationResult validateSubsystem(const std::string& subsystem,
                                                 const std::string& milestone,
                                                 const std::string& layer,
                                                 const std::string& detail = "");

    PlatformValidationReport validateFullPlatform(const std::string& orgId);

private:
    EnterpriseValidationEngine() = default;
};

} // namespace nexus::enterprise::certification

#endif // NEXUS_ENTERPRISE_VALIDATION_ENGINE_HPP
