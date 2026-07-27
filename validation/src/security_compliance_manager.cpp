#include "nexus/validation/security_compliance_manager.hpp"
#include <algorithm>

namespace nexus::validation {

// ── SecurityCertificationManager ─────────────────────────────────────────────

SecurityCertificationManager& SecurityCertificationManager::instance() {
    static SecurityCertificationManager inst;
    return inst;
}

SecurityAuditResult SecurityCertificationManager::auditArea(
    SecurityAuditArea area, const std::string& label,
    bool passed, const std::string& evidence, const std::string& standard) {

    SecurityAuditResult r{area, label, passed, evidence, standard};
    _results.push_back(r);
    return r;
}

size_t SecurityCertificationManager::passedCount() const {
    return static_cast<size_t>(std::count_if(
        _results.begin(), _results.end(),
        [](const SecurityAuditResult& r) { return r.passed; }));
}

bool SecurityCertificationManager::fullyCertified() const {
    return !_results.empty() && passedCount() == _results.size();
}

const std::vector<SecurityAuditResult>& SecurityCertificationManager::allResults() const {
    return _results;
}

// ── ComplianceValidationManager ───────────────────────────────────────────────

ComplianceValidationManager& ComplianceValidationManager::instance() {
    static ComplianceValidationManager inst;
    return inst;
}

ComplianceCheck ComplianceValidationManager::validatePolicy(
    CompliancePolicy policy, const std::string& label,
    bool compliant, const std::string& detail, const std::string& framework) {

    ComplianceCheck c{policy, label, compliant, detail, framework};
    _checks.push_back(c);
    return c;
}

bool ComplianceValidationManager::fullyCompliant() const {
    return !_checks.empty() && std::all_of(
        _checks.begin(), _checks.end(),
        [](const ComplianceCheck& c) { return c.compliant; });
}

size_t ComplianceValidationManager::passedCount() const {
    return static_cast<size_t>(std::count_if(
        _checks.begin(), _checks.end(),
        [](const ComplianceCheck& c) { return c.compliant; }));
}

const std::vector<ComplianceCheck>& ComplianceValidationManager::allChecks() const {
    return _checks;
}

} // namespace nexus::validation
