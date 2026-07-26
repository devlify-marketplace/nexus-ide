#ifndef NEXUS_ENTERPRISE_CERTIFICATION_MANAGER_HPP
#define NEXUS_ENTERPRISE_CERTIFICATION_MANAGER_HPP

#include <string>
#include <vector>
#include <unordered_map>

namespace nexus::enterprise::certification {

enum class EnterpriseCertDimension {
    security,
    reliability,
    performance,
    compliance,
    scalability,
    devOps,
};

struct EnterpriseMilestoneCertification {
    std::string milestoneId;
    std::string subsystemName;
    std::unordered_map<EnterpriseCertDimension, bool> dimensionResults;
    bool certified{false};
};

struct EnterprisePlatformCertificationReport {
    std::string platformVersion;
    int totalMilestones{0};
    int certifiedMilestones{0};
    std::vector<EnterpriseMilestoneCertification> milestones;
    bool platformCertified{false};
};

class EnterpriseCertificationManager {
public:
    static EnterpriseCertificationManager& instance();

    EnterpriseMilestoneCertification certifyMilestone(
        const std::string& milestoneId,
        const std::string& subsystemName);

    EnterprisePlatformCertificationReport certifyPlatform();

private:
    EnterpriseCertificationManager() = default;
};

} // namespace nexus::enterprise::certification

#endif // NEXUS_ENTERPRISE_CERTIFICATION_MANAGER_HPP
