#ifndef NEXUS_SECURITY_COMPLIANCE_MANAGER_HPP
#define NEXUS_SECURITY_COMPLIANCE_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::validation {

// ── SecurityCertificationManager ─────────────────────────────────────────────

enum class SecurityAuditArea {
    authentication, authorization, sessionManagement, encryption,
    secretsManagement, pluginIsolation, marketplaceSecurity,
    supplyChain, dependencyValidation, certificateValidation, codeSigning,
};

struct SecurityAuditResult {
    SecurityAuditArea area;
    std::string       label;
    bool              passed{true};
    std::string       evidence;
    std::string       standard;   // "OWASP", "NIST", "CIS", …
};

class SecurityCertificationManager {
public:
    static SecurityCertificationManager& instance();

    SecurityAuditResult auditArea(SecurityAuditArea area,
                                   const std::string& label,
                                   bool passed,
                                   const std::string& evidence,
                                   const std::string& standard = "NIST");

    size_t passedCount()     const;
    bool   fullyCertified()  const;
    const std::vector<SecurityAuditResult>& allResults() const;

private:
    SecurityCertificationManager() = default;
    std::vector<SecurityAuditResult> _results;
};

// ── ComplianceValidationManager ───────────────────────────────────────────────

enum class CompliancePolicy { dataRetention, auditLogging, policyEnforcement, enterpriseGovernance };

struct ComplianceCheck {
    CompliancePolicy policy;
    std::string      label;
    bool             compliant{true};
    std::string      detail;
    std::string      framework;   // "SOC2", "GDPR", "ISO27001", "HIPAA"
};

class ComplianceValidationManager {
public:
    static ComplianceValidationManager& instance();

    ComplianceCheck validatePolicy(CompliancePolicy policy,
                                    const std::string& label,
                                    bool compliant,
                                    const std::string& detail,
                                    const std::string& framework);

    bool   fullyCompliant()  const;
    size_t passedCount()     const;
    const std::vector<ComplianceCheck>& allChecks() const;

private:
    ComplianceValidationManager() = default;
    std::vector<ComplianceCheck> _checks;
};

} // namespace nexus::validation
#endif // NEXUS_SECURITY_COMPLIANCE_MANAGER_HPP
