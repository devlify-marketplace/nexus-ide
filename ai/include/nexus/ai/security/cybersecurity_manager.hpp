#ifndef NEXUS_CYBERSECURITY_MANAGER_HPP
#define NEXUS_CYBERSECURITY_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct FullSecurityReport {
    double overallRiskScore{10.0}; // 0.0 (safe) to 10.0 (high risk)
    size_t totalVulnerabilities{0};
    size_t totalSecretsFound{0};
    size_t totalVulnerableDependencies{0};
    std::string summaryText;
};

class CybersecurityManager {
public:
    static CybersecurityManager& instance();

    FullSecurityReport runFullSecurityAudit(const std::string& workspacePath);

private:
    CybersecurityManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_CYBERSECURITY_MANAGER_HPP
