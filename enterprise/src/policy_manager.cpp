#include "nexus/enterprise/policy_manager.hpp"
#include <algorithm>

namespace nexus::enterprise {

EnterprisePolicyManagerV2& EnterprisePolicyManagerV2::instance() {
    static EnterprisePolicyManagerV2 inst;
    return inst;
}

EnterprisePolicy EnterprisePolicyManagerV2::createPolicy(
    const std::string& name,
    EnterprisePolicyType type,
    const std::string& orgId,
    EnterprisePolicyEnforcement enforcement) {
    EnterprisePolicy policy;
    policy.policyId    = "pol-" + std::to_string(
        std::hash<std::string>{}(orgId + name) & 0xFFFFFF);
    policy.name        = name;
    policy.type        = type;
    policy.orgId       = orgId;
    policy.enforcement = enforcement;
    policy.active      = true;
    _policies.push_back(policy);
    return _policies.back();
}

bool EnterprisePolicyManagerV2::addRule(const std::string& policyId,
                                         const EnterprisePolicyRule& rule) {
    for (auto& p : _policies) {
        if (p.policyId == policyId) { p.rules.push_back(rule); return true; }
    }
    return false;
}

bool EnterprisePolicyManagerV2::evaluatePolicy(const std::string& policyId,
                                                const std::string&) const {
    for (const auto& p : _policies) {
        if (p.policyId == policyId && p.active) {
            for (const auto& r : p.rules) { if (r.enabled) return true; }
            return true; // active policy with no rules passes
        }
    }
    return false;
}

bool EnterprisePolicyManagerV2::deactivatePolicy(const std::string& policyId) {
    for (auto& p : _policies) {
        if (p.policyId == policyId) { p.active = false; return true; }
    }
    return false;
}

const std::vector<EnterprisePolicy>& EnterprisePolicyManagerV2::allPolicies() const {
    return _policies;
}

} // namespace nexus::enterprise
