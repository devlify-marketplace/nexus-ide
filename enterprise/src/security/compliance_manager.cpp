#include "nexus/enterprise/security/compliance_manager.hpp"
#include <algorithm>

namespace nexus::enterprise::security {

// ── ComplianceManager ────────────────────────────────────────────────────────

ComplianceManager& ComplianceManager::instance() {
    static ComplianceManager inst;
    return inst;
}

ComplianceControl ComplianceManager::registerControl(
    const std::string& name,
    ComplianceFramework framework,
    const std::string& evidence) {
    ComplianceControl ctrl;
    ctrl.controlId = "ctrl-" + std::to_string(
        std::hash<std::string>{}(name + std::to_string(static_cast<int>(framework)))
        & 0xFFFFFF);
    ctrl.name      = name;
    ctrl.framework = framework;
    ctrl.status    = ComplianceControlStatus::inProgress;
    ctrl.evidence  = evidence;
    _controls.push_back(ctrl);
    return _controls.back();
}

bool ComplianceManager::markControlCompliant(const std::string& controlId) {
    for (auto& c : _controls) {
        if (c.controlId == controlId) {
            c.status = ComplianceControlStatus::compliant;
            return true;
        }
    }
    return false;
}

bool ComplianceManager::markControlNonCompliant(const std::string& controlId) {
    for (auto& c : _controls) {
        if (c.controlId == controlId) {
            c.status = ComplianceControlStatus::nonCompliant;
            return true;
        }
    }
    return false;
}

ComplianceReport ComplianceManager::generateReport(
    const std::string& orgId,
    ComplianceFramework framework) const {

    ComplianceReport report;
    report.reportId  = "rpt-" + orgId + "-" +
                        std::to_string(static_cast<int>(framework));
    report.orgId     = orgId;
    report.framework = framework;

    for (const auto& c : _controls) {
        if (c.framework != framework) continue;
        report.totalControls++;
        if (c.status == ComplianceControlStatus::compliant)
            report.compliantControls++;
        else if (c.status == ComplianceControlStatus::nonCompliant)
            report.nonCompliantControls++;
    }

    report.complianceScorePct = report.totalControls > 0
        ? (static_cast<double>(report.compliantControls) /
           report.totalControls) * 100.0
        : 0.0;

    report.certified = (report.nonCompliantControls == 0 &&
                        report.totalControls > 0);
    return report;
}

const std::vector<ComplianceControl>& ComplianceManager::allControls() const {
    return _controls;
}

// ── GovernanceManager ────────────────────────────────────────────────────────

GovernanceManager& GovernanceManager::instance() {
    static GovernanceManager inst;
    return inst;
}

GovernancePolicy GovernanceManager::createPolicy(const std::string& name,
                                                   const std::string& orgId,
                                                   const std::string& scope) {
    GovernancePolicy p;
    p.policyId = "gov-" + std::to_string(
        std::hash<std::string>{}(orgId + name + scope) & 0xFFFFFF);
    p.name     = name;
    p.orgId    = orgId;
    p.scope    = scope;
    p.enforced = false; // requires explicit enforcement
    _policies.push_back(p);
    return _policies.back();
}

bool GovernanceManager::enforcePolicy(const std::string& policyId) {
    for (auto& p : _policies) {
        if (p.policyId == policyId) { p.enforced = true; return true; }
    }
    return false;
}

bool GovernanceManager::suspendPolicy(const std::string& policyId) {
    for (auto& p : _policies) {
        if (p.policyId == policyId) { p.enforced = false; return true; }
    }
    return false;
}

const std::vector<GovernancePolicy>& GovernanceManager::allPolicies() const {
    return _policies;
}

size_t GovernanceManager::enforcedPolicyCount() const {
    return static_cast<size_t>(
        std::count_if(_policies.begin(), _policies.end(),
                      [](const GovernancePolicy& p) { return p.enforced; }));
}

} // namespace nexus::enterprise::security
