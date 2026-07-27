#include "nexus/validation/accessibility_reliability_audit.hpp"
#include <algorithm>

namespace nexus::validation {

// ── AccessibilityManager ──────────────────────────────────────────────────────

AccessibilityManager& AccessibilityManager::instance() {
    static AccessibilityManager inst;
    return inst;
}

A11yResult AccessibilityManager::validateFeature(
    A11yFeature feature, const std::string& label,
    bool passed, const std::string& standard, const std::string& detail) {

    A11yResult r{feature, label, passed, standard, detail};
    _results.push_back(r);
    return r;
}

size_t AccessibilityManager::passedCount() const {
    return static_cast<size_t>(std::count_if(
        _results.begin(), _results.end(),
        [](const A11yResult& r) { return r.passed; }));
}

bool AccessibilityManager::fullyCertified() const {
    return !_results.empty() && passedCount() == _results.size();
}

const std::vector<A11yResult>& AccessibilityManager::allResults() const {
    return _results;
}

// ── ReliabilityManager ────────────────────────────────────────────────────────

ReliabilityManager& ReliabilityManager::instance() {
    static ReliabilityManager inst;
    return inst;
}

ReliabilityResult ReliabilityManager::runScenario(
    StressScenario scenario, const std::string& label,
    bool survived, bool recoveredGracefully,
    double recoveryTimeMs, const std::string& detail) {

    ReliabilityResult r;
    r.scenario             = scenario;
    r.label                = label;
    r.survived             = survived;
    r.recoveredGracefully  = recoveredGracefully;
    r.recoveryTimeMs       = recoveryTimeMs;
    r.detail               = detail;
    _results.push_back(r);
    return r;
}

size_t ReliabilityManager::passedCount() const {
    return static_cast<size_t>(std::count_if(
        _results.begin(), _results.end(),
        [](const ReliabilityResult& r) {
            return r.survived && r.recoveredGracefully;
        }));
}

bool ReliabilityManager::fullyCertified() const {
    return !_results.empty() && passedCount() == _results.size();
}

const std::vector<ReliabilityResult>& ReliabilityManager::allResults() const {
    return _results;
}

// ── ReleaseAuditManager ───────────────────────────────────────────────────────

ReleaseAuditManager& ReleaseAuditManager::instance() {
    static ReleaseAuditManager inst;
    return inst;
}

AuditGate ReleaseAuditManager::addGate(const std::string& domain,
                                         const std::string& description,
                                         bool passed) {
    AuditGate g{domain, description, passed};
    _gates.push_back(g);
    return g;
}

ReleaseAuditReport ReleaseAuditManager::generateReport(
    const std::string& version, const std::vector<AuditGate>& gates) {

    ReleaseAuditReport r;
    r.version    = version;
    r.gates      = gates;
    r.totalGates = static_cast<int>(gates.size());
    r.passedGates = static_cast<int>(std::count_if(
        gates.begin(), gates.end(),
        [](const AuditGate& g) { return g.passed; }));
    r.readyForGlobalDeployment = r.passedGates == r.totalGates;
    return r;
}

const std::vector<AuditGate>& ReleaseAuditManager::allGates() const {
    return _gates;
}

} // namespace nexus::validation
