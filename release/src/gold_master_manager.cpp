#include "nexus/release/gold_master_manager.hpp"
#include <algorithm>

namespace nexus::release::gm {

// ── GoldMasterManager ─────────────────────────────────────────────────────────

GoldMasterManager& GoldMasterManager::instance() {
    static GoldMasterManager inst;
    return inst;
}

ComponentLock GoldMasterManager::registerComponent(const std::string& component, const std::string& commit) {
    ComponentLock lock{component, commit, LockState::frozen};
    _locks.push_back(lock);
    return lock;
}

GoldMasterStatus GoldMasterManager::certifyBuild(const std::string& buildId, const std::string& timestamp) {
    _status.buildId = buildId;
    _status.buildTimestamp = timestamp;
    _status.codeFrozen = true;
    _status.docsFrozen = true;
    _status.apiFrozen = true;
    _status.metadataFrozen = true;
    _status.readyForRelease = isFullyFrozen();
    return _status;
}

bool GoldMasterManager::isFullyFrozen() const {
    return !_locks.empty() && std::all_of(_locks.begin(), _locks.end(), [](const ComponentLock& l) {
        return l.state == LockState::frozen;
    });
}

const std::vector<ComponentLock>& GoldMasterManager::allLocks() const {
    return _locks;
}

const GoldMasterStatus& GoldMasterManager::currentStatus() const {
    return _status;
}

// ── ArtifactVerificationManager ───────────────────────────────────────────────

ArtifactVerificationManager& ArtifactVerificationManager::instance() {
    static ArtifactVerificationManager inst;
    return inst;
}

GmArtifact ArtifactVerificationManager::verifyArtifact(
    const std::string& os, const std::string& name,
    const std::string& hash, bool signedCert,
    bool manifestValid, bool checksumMatches) {

    GmArtifact art{os, name, hash, signedCert, manifestValid, checksumMatches};
    _artifacts.push_back(art);
    return art;
}

size_t ArtifactVerificationManager::verifiedCount() const {
    return static_cast<size_t>(std::count_if(_artifacts.begin(), _artifacts.end(), [](const GmArtifact& a) {
        return a.signedCert && a.manifestValid && a.checksumMatches;
    }));
}

bool ArtifactVerificationManager::allArtifactsValid() const {
    return !_artifacts.empty() && verifiedCount() == _artifacts.size();
}

const std::vector<GmArtifact>& ArtifactVerificationManager::allArtifacts() const {
    return _artifacts;
}

} // namespace nexus::release::gm
