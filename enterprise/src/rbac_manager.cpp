#include "nexus/enterprise/rbac_manager.hpp"
#include <algorithm>

namespace nexus::enterprise {

EnterpriseRBACManager& EnterpriseRBACManager::instance() {
    static EnterpriseRBACManager inst;
    return inst;
}

EnterpriseRole EnterpriseRBACManager::createRole(const std::string& name,
                                                   const std::vector<RBACPermission>& perms,
                                                   bool isCustom) {
    EnterpriseRole role;
    role.roleId      = "role-" + std::to_string(std::hash<std::string>{}(name) & 0xFFFFFF);
    role.name        = name;
    role.isCustom    = isCustom;
    role.permissions = perms;
    _roles.push_back(role);
    return _roles.back();
}

bool EnterpriseRBACManager::assignRole(const std::string& userId,
                                        const std::string& roleId,
                                        const std::string& orgId,
                                        const std::string& resourceId) {
    auto dup = std::find_if(_assignments.begin(), _assignments.end(),
        [&](const RoleAssignment& a) {
            return a.userId == userId && a.roleId == roleId && a.orgId == orgId;
        });
    if (dup != _assignments.end()) return false;
    _assignments.push_back({userId, roleId, orgId, resourceId});
    return true;
}

bool EnterpriseRBACManager::revokeRole(const std::string& userId,
                                        const std::string& roleId,
                                        const std::string& orgId) {
    const size_t before = _assignments.size();
    _assignments.erase(
        std::remove_if(_assignments.begin(), _assignments.end(),
            [&](const RoleAssignment& a) {
                return a.userId == userId && a.roleId == roleId && a.orgId == orgId;
            }),
        _assignments.end());
    return _assignments.size() < before;
}

bool EnterpriseRBACManager::hasPermission(const std::string& userId,
                                           const std::string& resource,
                                           const std::string& action) const {
    for (const auto& a : _assignments) {
        if (a.userId != userId) continue;
        for (const auto& role : _roles) {
            if (role.roleId != a.roleId) continue;
            for (const auto& perm : role.permissions) {
                if (perm.resource == resource && perm.action == action) return true;
            }
        }
    }
    return false;
}

std::vector<RoleAssignment> EnterpriseRBACManager::assignmentsForUser(
    const std::string& userId) const {
    std::vector<RoleAssignment> result;
    for (const auto& a : _assignments) {
        if (a.userId == userId) result.push_back(a);
    }
    return result;
}

} // namespace nexus::enterprise
