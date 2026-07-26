#include "nexus/enterprise/devops/release_recovery_manager.hpp"
#include <algorithm>

namespace nexus::enterprise::devops {

// ── ReleaseManager ──────────────────────────────────────────────────────────

ReleaseManager& ReleaseManager::instance() {
    static ReleaseManager inst;
    return inst;
}

Release ReleaseManager::createRelease(
    const std::string& version, const std::string& orgId,
    const std::string& workspaceId, ReleaseChannel channel,
    const std::string& releaseNotes) {

    Release r;
    r.releaseId    = "rel-" + std::to_string(
        std::hash<std::string>{}(orgId + version) & 0xFFFFFF);
    r.version      = version;
    r.orgId        = orgId;
    r.workspaceId  = workspaceId;
    r.channel      = channel;
    r.status       = ReleaseStatus::draft;
    r.releaseNotes = releaseNotes;
    _releases.push_back(r);
    return _releases.back();
}

bool ReleaseManager::stageRelease(const std::string& releaseId) {
    auto* r = findRelease(releaseId);
    if (!r || r->status != ReleaseStatus::draft) return false;
    r->status = ReleaseStatus::staged;
    return true;
}

bool ReleaseManager::approveRelease(const std::string& releaseId,
                                     const std::string& approvedBy) {
    auto* r = findRelease(releaseId);
    if (!r || r->status != ReleaseStatus::staged) return false;
    r->status     = ReleaseStatus::released;
    r->approvedBy = approvedBy;
    return true;
}

bool ReleaseManager::rollbackRelease(const std::string& releaseId) {
    auto* r = findRelease(releaseId);
    if (!r) return false;
    r->status = ReleaseStatus::rolledBack;
    return true;
}

bool ReleaseManager::deprecateRelease(const std::string& releaseId) {
    auto* r = findRelease(releaseId);
    if (!r) return false;
    r->status = ReleaseStatus::deprecated;
    return true;
}

Release* ReleaseManager::findRelease(const std::string& id) {
    for (auto& r : _releases) if (r.releaseId == id) return &r;
    return nullptr;
}

const std::vector<Release>& ReleaseManager::allReleases() const {
    return _releases;
}

size_t ReleaseManager::releasedCount() const {
    return static_cast<size_t>(std::count_if(
        _releases.begin(), _releases.end(),
        [](const Release& r) { return r.status == ReleaseStatus::released; }));
}

// ── RecoveryManager ─────────────────────────────────────────────────────────

RecoveryManager& RecoveryManager::instance() {
    static RecoveryManager inst;
    return inst;
}

RecoveryJob RecoveryManager::initiateRecovery(
    RecoveryType type, const std::string& targetId,
    const std::string& orgId) {

    RecoveryJob job;
    job.jobId     = "rec-" + std::to_string(_jobs.size() + 1);
    job.type      = type;
    job.targetId  = targetId;
    job.orgId     = orgId;
    job.status    = RecoveryStatus::inProgress;
    job.durationMs = 0;
    _jobs.push_back(job);
    return _jobs.back();
}

bool RecoveryManager::completeRecovery(const std::string& jobId) {
    for (auto& j : _jobs) {
        if (j.jobId == jobId) {
            j.status     = RecoveryStatus::succeeded;
            j.durationMs = 250; // simulated recovery time
            return true;
        }
    }
    return false;
}

bool RecoveryManager::failRecovery(const std::string& jobId) {
    for (auto& j : _jobs) {
        if (j.jobId == jobId) { j.status = RecoveryStatus::failed; return true; }
    }
    return false;
}

const std::vector<RecoveryJob>& RecoveryManager::allJobs() const {
    return _jobs;
}

size_t RecoveryManager::succeededCount() const {
    return static_cast<size_t>(std::count_if(
        _jobs.begin(), _jobs.end(),
        [](const RecoveryJob& j) { return j.status == RecoveryStatus::succeeded; }));
}

} // namespace nexus::enterprise::devops
