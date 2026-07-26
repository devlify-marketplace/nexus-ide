#ifndef NEXUS_SECURITY_AUDITOR_HPP
#define NEXUS_SECURITY_AUDITOR_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct SecurityAuditResult {
    std::string category;   // "Authentication", "Encryption", "Privacy"
    bool passed{false};
    std::string detail;
};

struct SecurityCertification {
    std::vector<SecurityAuditResult> results;
    size_t categoriesAudited{0};
    size_t passed{0};
    bool certified{false};
};

class SecurityAuditor {
public:
    static SecurityAuditor& instance();

    SecurityCertification auditFullSecurity();

private:
    SecurityAuditor() = default;
};

} // namespace nexus::ai

#endif // NEXUS_SECURITY_AUDITOR_HPP
