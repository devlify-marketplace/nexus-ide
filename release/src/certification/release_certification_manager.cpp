#include "nexus/release/certification/release_certification_manager.hpp"
#include <algorithm>

namespace nexus::release::certification {

// ── ReleaseCertificationManager ───────────────────────────────────────────────

ReleaseCertificationManager& ReleaseCertificationManager::instance() {
    static ReleaseCertificationManager inst;
    return inst;
}

CertGate ReleaseCertificationManager::addGate(
    const std::string& gate, const std::string& domain,
    bool passed, const std::string& detail) {
    return CertGate{gate, domain, passed, detail};
}

ReleaseCertReport ReleaseCertificationManager::generateReport(
    const std::string& version,
    const std::vector<CertGate>& gates) {

    ReleaseCertReport r;
    r.version      = version;
    r.gates        = gates;
    r.totalGates   = static_cast<int>(gates.size());
    r.passedGates  = static_cast<int>(std::count_if(
        gates.begin(), gates.end(),
        [](const CertGate& g) { return g.passed; }));
    r.certified    = r.passedGates == r.totalGates;
    return r;
}

SystemValidationResult ReleaseCertificationManager::validateSubsystem(
    const std::string& subsystem, bool validated, const std::string& note) {
    SystemValidationResult r{subsystem, validated, note};
    _subsystems.push_back(r);
    return r;
}

const std::vector<SystemValidationResult>&
ReleaseCertificationManager::allSubsystemResults() const { return _subsystems; }

// ── ReleaseCandidateManager ───────────────────────────────────────────────────

ReleaseCandidateManager& ReleaseCandidateManager::instance() {
    static ReleaseCandidateManager inst;
    return inst;
}

RCBuildRecord ReleaseCandidateManager::createRC(
    const std::string& version,
    const std::string& releaseDate,
    const std::string& gitTag) {

    RCBuildRecord r;
    r.rcId           = "rc-" + std::to_string(_rcs.size() + 1);
    r.version        = version;
    r.status         = RCStatus::validating;
    r.releaseDate    = releaseDate;
    r.gitTag         = gitTag;
    r.readyForRelease = false;
    _rcs.push_back(r);
    return _rcs.back();
}

bool ReleaseCandidateManager::approveRC(const std::string& rcId) {
    for (auto& r : _rcs) {
        if (r.rcId == rcId) {
            r.status          = RCStatus::approved;
            r.readyForRelease = (r.passedChecks == r.totalChecks && r.totalChecks > 0);
            return true;
        }
    }
    return false;
}

bool ReleaseCandidateManager::rejectRC(const std::string& rcId,
                                        const std::string&) {
    for (auto& r : _rcs) {
        if (r.rcId == rcId) { r.status = RCStatus::rejected; return true; }
    }
    return false;
}

bool ReleaseCandidateManager::updateCheckCounts(
    const std::string& rcId, int totalChecks, int passedChecks) {
    for (auto& r : _rcs) {
        if (r.rcId == rcId) {
            r.totalChecks  = totalChecks;
            r.passedChecks = passedChecks;
            return true;
        }
    }
    return false;
}

const RCBuildRecord* ReleaseCandidateManager::findRC(const std::string& id) const {
    for (const auto& r : _rcs) if (r.rcId == id) return &r;
    return nullptr;
}

const std::vector<RCBuildRecord>& ReleaseCandidateManager::allRCs() const {
    return _rcs;
}

} // namespace nexus::release::certification
