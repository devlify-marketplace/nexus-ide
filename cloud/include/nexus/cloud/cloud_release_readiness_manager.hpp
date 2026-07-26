#ifndef NEXUS_CLOUD_RELEASE_READINESS_MANAGER_HPP
#define NEXUS_CLOUD_RELEASE_READINESS_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

struct CloudReleaseManifest {
    std::string platformVersion;
    std::string releaseDate;
    size_t totalMilestones{0};
    size_t totalCloudSubsystems{0};
    std::vector<std::string> completedFeatures;
    std::vector<std::string> knownIssues;
    bool readyForDeployment{false};
};

struct CloudReleaseChecklist {
    bool allTestsPassed{false};
    bool reliabilityCertified{false};
    bool scalabilityVerified{false};
    bool securityAuditPassed{false};
    bool disasterRecoveryVerified{false};
    bool offlineModeVerified{false};
    bool compatibilityVerified{false};
    bool documentationComplete{false};
};

class CloudReleaseReadinessManager {
public:
    static CloudReleaseReadinessManager& instance();

    CloudReleaseManifest generateManifest(const std::string& version);
    CloudReleaseChecklist generateChecklist();
    bool isReadyForDeployment();

private:
    CloudReleaseReadinessManager() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_CLOUD_RELEASE_READINESS_MANAGER_HPP
