#include "nexus/launch/release_preparation_manager.hpp"
#include <algorithm>

namespace nexus::launch {

// ── ReleasePreparationManager ─────────────────────────────────────────────────

ReleasePreparationManager& ReleasePreparationManager::instance() {
    static ReleasePreparationManager inst;
    return inst;
}

ReleaseArtifact ReleasePreparationManager::registerArtifact(
    ReleaseArtifactType type,
    const std::string& filename,
    const std::string& sha256,
    const std::string& version,
    size_t sizeBytes) {

    ReleaseArtifact a{type, filename, sha256, version, sizeBytes, true, true};
    _artifacts.push_back(a);
    return a;
}

DeploymentTarget ReleasePreparationManager::addDeploymentTarget(
    const std::string& label,
    const std::string& url,
    bool reachable,
    bool synchronized) {

    DeploymentTarget t{label, url, reachable, synchronized};
    _targets.push_back(t);
    return t;
}

size_t ReleasePreparationManager::signedArtifactCount() const {
    return static_cast<size_t>(std::count_if(
        _artifacts.begin(), _artifacts.end(),
        [](const ReleaseArtifact& a) { return a.signed_; }));
}

size_t ReleasePreparationManager::verifiedArtifactCount() const {
    return static_cast<size_t>(std::count_if(
        _artifacts.begin(), _artifacts.end(),
        [](const ReleaseArtifact& a) { return a.verified; }));
}

size_t ReleasePreparationManager::reachableTargetCount() const {
    return static_cast<size_t>(std::count_if(
        _targets.begin(), _targets.end(),
        [](const DeploymentTarget& t) { return t.reachable && t.synchronized; }));
}

const std::vector<ReleaseArtifact>& ReleasePreparationManager::allArtifacts() const {
    return _artifacts;
}

const std::vector<DeploymentTarget>& ReleasePreparationManager::allTargets() const {
    return _targets;
}

// ── LaunchManager ─────────────────────────────────────────────────────────────

LaunchManager& LaunchManager::instance() {
    static LaunchManager inst;
    return inst;
}

LaunchGate LaunchManager::addGate(const std::string& domain,
                                   const std::string& description,
                                   bool passed) {
    LaunchGate g{domain, description, passed ? LaunchGateStatus::passed : LaunchGateStatus::failed};
    _gates.push_back(g);
    return g;
}

LaunchReadinessReport LaunchManager::generateReport(
    const std::string& version,
    const std::vector<LaunchGate>& gates) {

    LaunchReadinessReport r;
    r.version = version;
    r.gates = gates;
    r.totalGates = static_cast<int>(gates.size());
    r.passedGates = static_cast<int>(std::count_if(
        gates.begin(), gates.end(),
        [](const LaunchGate& g) { return g.status == LaunchGateStatus::passed; }));
    r.launchApproved = (r.passedGates == r.totalGates && r.totalGates > 0);
    return r;
}

const std::vector<LaunchGate>& LaunchManager::allGates() const {
    return _gates;
}

} // namespace nexus::launch
