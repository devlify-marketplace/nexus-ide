#ifndef NEXUS_ENTERPRISE_POLICY_MANAGER_HPP
#define NEXUS_ENTERPRISE_POLICY_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::enterprise {

enum class EnterprisePolicyType {
    password, authentication, aiUsage, repository,
    deployment, security, dataRetention, compliance,
};

enum class EnterprisePolicyEnforcement { advisory, enforced, blocking };

struct EnterprisePolicyRule {
    std::string ruleId;
    std::string description;
    std::string condition;
    bool enabled{true};
};

struct EnterprisePolicy {
    std::string policyId;
    std::string name;
    EnterprisePolicyType type;
    EnterprisePolicyEnforcement enforcement{EnterprisePolicyEnforcement::enforced};
    std::string orgId;
    std::vector<EnterprisePolicyRule> rules;
    bool active{true};
};

class EnterprisePolicyManagerV2 {
public:
    static EnterprisePolicyManagerV2& instance();

    EnterprisePolicy createPolicy(const std::string& name,
                                   EnterprisePolicyType type,
                                   const std::string& orgId,
                                   EnterprisePolicyEnforcement enforcement =
                                       EnterprisePolicyEnforcement::enforced);

    bool addRule(const std::string& policyId, const EnterprisePolicyRule& rule);
    bool evaluatePolicy(const std::string& policyId,
                        const std::string& contextJson) const;
    bool deactivatePolicy(const std::string& policyId);
    const std::vector<EnterprisePolicy>& allPolicies() const;

private:
    EnterprisePolicyManagerV2() = default;
    std::vector<EnterprisePolicy> _policies;
};

} // namespace nexus::enterprise

#endif // NEXUS_ENTERPRISE_POLICY_MANAGER_HPP
