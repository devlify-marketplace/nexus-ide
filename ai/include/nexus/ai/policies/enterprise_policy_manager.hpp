#ifndef NEXUS_ENTERPRISE_POLICY_MANAGER_HPP
#define NEXUS_ENTERPRISE_POLICY_MANAGER_HPP

#include <string>

namespace nexus::ai {

enum class UserRole {
    DEVELOPER,
    LEAD,
    ADMIN
};

class EnterprisePolicyManager {
public:
    static EnterprisePolicyManager& instance();

    bool isActionAllowed(UserRole role, const std::string& actionName);
    bool isDataExportPermitted(const std::string& repositoryId);

private:
    EnterprisePolicyManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_ENTERPRISE_POLICY_MANAGER_HPP
