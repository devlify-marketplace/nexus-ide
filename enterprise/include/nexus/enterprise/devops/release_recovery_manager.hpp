#ifndef NEXUS_RELEASE_RECOVERY_MANAGER_HPP
#define NEXUS_RELEASE_RECOVERY_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::enterprise::devops {

// ── ReleaseManager ─────────────────────────────────────────────────────────

enum class ReleaseStatus { draft, staged, released, rolledBack, deprecated };
enum class ReleaseChannel { alpha, beta, rc, stable };

struct Release {
    std::string releaseId;
    std::string version;     // semver e.g. "2.1.0"
    std::string orgId;
    std::string workspaceId;
    ReleaseChannel channel;
    ReleaseStatus status{ReleaseStatus::draft};
    std::string releaseNotes;
    std::string approvedBy;
};

class ReleaseManager {
public:
    static ReleaseManager& instance();

    Release createRelease(const std::string& version,
                           const std::string& orgId,
                           const std::string& workspaceId,
                           ReleaseChannel channel,
                           const std::string& releaseNotes);

    bool stageRelease(const std::string& releaseId);
    bool approveRelease(const std::string& releaseId,
                         const std::string& approvedBy);
    bool rollbackRelease(const std::string& releaseId);
    bool deprecateRelease(const std::string& releaseId);

    Release* findRelease(const std::string& releaseId);
    const std::vector<Release>& allReleases() const;
    size_t releasedCount() const;

private:
    ReleaseManager() = default;
    std::vector<Release> _releases;
};

// ── RecoveryManager ────────────────────────────────────────────────────────

enum class RecoveryType { pipelineRecovery, deploymentRollback,
                          infraRecovery, clusterRecovery, fullDR };
enum class RecoveryStatus { pending, inProgress, succeeded, failed };

struct RecoveryJob {
    std::string jobId;
    RecoveryType type;
    std::string targetId;       // pipeline/deployment/cluster ID
    std::string orgId;
    RecoveryStatus status{RecoveryStatus::pending};
    unsigned int durationMs{0};
};

class RecoveryManager {
public:
    static RecoveryManager& instance();

    RecoveryJob initiateRecovery(RecoveryType type,
                                  const std::string& targetId,
                                  const std::string& orgId);

    bool completeRecovery(const std::string& jobId);
    bool failRecovery(const std::string& jobId);

    const std::vector<RecoveryJob>& allJobs() const;
    size_t succeededCount() const;

private:
    RecoveryManager() = default;
    std::vector<RecoveryJob> _jobs;
};

} // namespace nexus::enterprise::devops

#endif // NEXUS_RELEASE_RECOVERY_MANAGER_HPP
