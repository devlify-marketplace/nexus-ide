#ifndef NEXUS_CLOUD_SECURITY_AUDITOR_HPP
#define NEXUS_CLOUD_SECURITY_AUDITOR_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

struct CloudSecurityAuditResult {
    std::string category;
    bool passed{false};
    std::string detail;
};

struct CloudSecurityCertification {
    std::vector<CloudSecurityAuditResult> results;
    size_t categoriesAudited{0};
    size_t passed{0};
    size_t violations{0};
    bool certified{false};
};

class CloudSecurityAuditor {
public:
    static CloudSecurityAuditor& instance();

    CloudSecurityCertification auditFullCloudSecurity();

private:
    CloudSecurityAuditor() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_CLOUD_SECURITY_AUDITOR_HPP
