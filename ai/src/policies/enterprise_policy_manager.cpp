#include "nexus/ai/policies/enterprise_policy_manager.hpp"

namespace nexus::ai {

EnterprisePolicyManager& EnterprisePolicyManager::instance() {
    static EnterprisePolicyManager inst;
    return inst;
}

bool EnterprisePolicyManager::isActionAllowed(UserRole role, const std::string& actionName) {
    if (actionName == "DEPLOY_PRODUCTION" && role != UserRole::LEAD && role != UserRole::ADMIN) {
        return false;
    }
    return true;
}

bool EnterprisePolicyManager::isDataExportPermitted(const std::string& repositoryId) {
    (void)repositoryId;
    return true;
}

} // namespace nexus::ai
