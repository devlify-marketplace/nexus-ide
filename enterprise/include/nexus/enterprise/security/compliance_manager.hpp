#ifndef NEXUS_COMPLIANCE_MANAGER_HPP
#define NEXUS_COMPLIANCE_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::enterprise::security {

enum class ComplianceFramework {
    soc2TypeII,
    iso27001,
    hipaa,
    gdpr,
    pciDss,
    fedramp,
    nist80053,
    custom,
};

enum class ComplianceControlStatus { compliant, nonCompliant, notApplicable, inProgress };

struct ComplianceControl {
    std::string controlId;
    std::string name;
    ComplianceFramework framework;
    ComplianceControlStatus status{ComplianceControlStatus::inProgress};
    std::string evidence;       // audit evidence description
};

struct ComplianceReport {
    std::string reportId;
    std::string orgId;
    ComplianceFramework framework;
    int totalControls{0};
    int compliantControls{0};
    int nonCompliantControls{0};
    double complianceScorePct{0.0};
    bool certified{false};
};

struct GovernancePolicy {
    std::string policyId;
    std::string name;
    std::string orgId;
    std::string scope;      // "workspace", "ai", "deployment", "repository"
    bool enforced{true};
};

class ComplianceManager {
public:
    static ComplianceManager& instance();

    ComplianceControl registerControl(const std::string& name,
                                       ComplianceFramework framework,
                                       const std::string& evidence = "");

    bool markControlCompliant(const std::string& controlId);
    bool markControlNonCompliant(const std::string& controlId);

    ComplianceReport generateReport(const std::string& orgId,
                                     ComplianceFramework framework) const;

    const std::vector<ComplianceControl>& allControls() const;

private:
    ComplianceManager() = default;
    std::vector<ComplianceControl> _controls;
};

class GovernanceManager {
public:
    static GovernanceManager& instance();

    GovernancePolicy createPolicy(const std::string& name,
                                   const std::string& orgId,
                                   const std::string& scope);

    bool enforcePolicy(const std::string& policyId);
    bool suspendPolicy(const std::string& policyId);

    const std::vector<GovernancePolicy>& allPolicies() const;
    size_t enforcedPolicyCount() const;

private:
    GovernanceManager() = default;
    std::vector<GovernancePolicy> _policies;
};

} // namespace nexus::enterprise::security

#endif // NEXUS_COMPLIANCE_MANAGER_HPP
