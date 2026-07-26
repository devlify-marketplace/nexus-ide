#ifndef NEXUS_RELEASE_READINESS_MANAGER_HPP
#define NEXUS_RELEASE_READINESS_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct ReleaseManifest {
    std::string platformVersion;     // "1.0.0"
    std::string releaseDate;
    size_t totalMilestones{0};
    size_t totalFiles{0};
    size_t totalLinesOfCode{0};
    std::vector<std::string> completedFeatures;
    std::vector<std::string> knownIssues;
    bool readyForRelease{false};
};

struct ReleaseChecklist {
    bool allTestsPassed{false};
    bool noCompilerWarnings{false};
    bool documentationComplete{false};
    bool securityAuditPassed{false};
    bool performanceCertified{false};
    bool compatibilityVerified{false};
    bool changelogUpdated{false};
    bool versionTagged{false};
};

class ReleaseReadinessManager {
public:
    static ReleaseReadinessManager& instance();

    ReleaseManifest generateManifest(const std::string& version);
    ReleaseChecklist generateChecklist();
    bool isReadyForRelease();

private:
    ReleaseReadinessManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_RELEASE_READINESS_MANAGER_HPP
