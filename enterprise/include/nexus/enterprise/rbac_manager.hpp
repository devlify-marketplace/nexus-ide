#ifndef NEXUS_ENTERPRISE_RBAC_MANAGER_HPP
#define NEXUS_ENTERPRISE_RBAC_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::enterprise {

struct RBACPermission {
    std::string permissionId;
    std::string resource;
    std::string action;
};

struct EnterpriseRole {
    std::string roleId;
    std::string name;
    bool isCustom{false};
    std::vector<RBACPermission> permissions;
};

struct RoleAssignment {
    std::string userId;
    std::string roleId;
    std::string orgId;
    std::string resourceId;
};

class EnterpriseRBACManager {
public:
    static EnterpriseRBACManager& instance();

    EnterpriseRole createRole(const std::string& name,
                               const std::vector<RBACPermission>& perms,
                               bool isCustom = false);

    bool assignRole(const std::string& userId,
                    const std::string& roleId,
                    const std::string& orgId,
                    const std::string& resourceId = "");

    bool revokeRole(const std::string& userId,
                    const std::string& roleId,
                    const std::string& orgId);

    bool hasPermission(const std::string& userId,
                       const std::string& resource,
                       const std::string& action) const;

    std::vector<RoleAssignment> assignmentsForUser(const std::string& userId) const;

private:
    EnterpriseRBACManager() = default;
    std::vector<EnterpriseRole>  _roles;
    std::vector<RoleAssignment>  _assignments;
};

} // namespace nexus::enterprise

#endif // NEXUS_ENTERPRISE_RBAC_MANAGER_HPP
