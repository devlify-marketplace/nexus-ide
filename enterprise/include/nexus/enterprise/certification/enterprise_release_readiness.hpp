#ifndef NEXUS_ENTERPRISE_RELEASE_READINESS_HPP
#define NEXUS_ENTERPRISE_RELEASE_READINESS_HPP

#include <string>
#include <vector>

namespace nexus::enterprise::certification {

struct EnterpriseReleaseManifest {
    std::string platformVersion;
    std::string releaseDate;
    int totalMilestones{0};
    int totalSubsystems{0};
    int totalModules{0};
    std::vector<std::string> completedFeatures;
    std::vector<std::string> knownIssues;
    bool readyForDeployment{false};
};

struct EnterpriseReleaseChecklist {
    bool organizationManagementVerified{false};
    bool rbacCertified{false};
    bool policyEngineCertified{false};
    bool auditPlatformCertified{false};
    bool zeroTrustCertified{false};
    bool secretsManagementCertified{false};
    bool complianceCertified{false};
    bool threatDetectionCertified{false};
    bool cicdPlatformCertified{false};
    bool gitOpsCertified{false};
    bool kubernetesCertified{false};
    bool releaseManagementCertified{false};
    bool disasterRecoveryCertified{false};
    bool documentationComplete{false};

    bool isFullyReady() const {
        return organizationManagementVerified && rbacCertified &&
               policyEngineCertified && auditPlatformCertified &&
               zeroTrustCertified && secretsManagementCertified &&
               complianceCertified && threatDetectionCertified &&
               cicdPlatformCertified && gitOpsCertified &&
               kubernetesCertified && releaseManagementCertified &&
               disasterRecoveryCertified && documentationComplete;
    }
};

class EnterpriseReleaseReadinessManager {
public:
    static EnterpriseReleaseReadinessManager& instance();

    EnterpriseReleaseManifest  generateManifest();
    EnterpriseReleaseChecklist generateChecklist();
    bool isReadyForDeployment();

private:
    EnterpriseReleaseReadinessManager() = default;
};

} // namespace nexus::enterprise::certification

#endif // NEXUS_ENTERPRISE_RELEASE_READINESS_HPP
