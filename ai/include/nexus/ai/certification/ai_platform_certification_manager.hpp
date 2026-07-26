#ifndef NEXUS_AI_PLATFORM_CERTIFICATION_MANAGER_HPP
#define NEXUS_AI_PLATFORM_CERTIFICATION_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct SubsystemCertification {
    std::string milestoneId;   // "M151", "M152" ...
    std::string subsystemName;
    bool unitTestsPassed{false};
    bool integrationPassed{false};
    bool performancePassed{false};
    bool securityPassed{false};
    bool documentationPassed{false};
    bool certified{false};
};

struct PlatformCertificationReport {
    size_t totalSubsystems{0};
    size_t certifiedSubsystems{0};
    std::vector<SubsystemCertification> subsystems;
    bool platformCertified{false};
    std::string platformVersion;
};

class AIPlatformCertificationManager {
public:
    static AIPlatformCertificationManager& instance();

    PlatformCertificationReport certifyPlatform();
    SubsystemCertification certifySubsystem(const std::string& milestoneId,
                                             const std::string& name);

private:
    AIPlatformCertificationManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_AI_PLATFORM_CERTIFICATION_MANAGER_HPP
