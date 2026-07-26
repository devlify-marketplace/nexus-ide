#ifndef NEXUS_CLOUD_CERTIFICATION_MANAGER_HPP
#define NEXUS_CLOUD_CERTIFICATION_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

struct CloudSubsystemCertification {
    std::string milestoneId;
    std::string subsystemName;
    bool reliabilityPassed{false};
    bool scalabilityPassed{false};
    bool securityPassed{false};
    bool recoveryPassed{false};
    bool compatibilityPassed{false};
    bool certified{false};
};

struct CloudPlatformCertificationReport {
    size_t totalSubsystems{0};
    size_t certifiedSubsystems{0};
    std::vector<CloudSubsystemCertification> subsystems;
    bool platformCertified{false};
    std::string platformVersion;
};

class CloudCertificationManager {
public:
    static CloudCertificationManager& instance();

    CloudPlatformCertificationReport certifyCloudPlatform();
    CloudSubsystemCertification certifySubsystem(const std::string& milestoneId,
                                                   const std::string& name);

private:
    CloudCertificationManager() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_CLOUD_CERTIFICATION_MANAGER_HPP
