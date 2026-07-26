#include "nexus/enterprise/organization_manager.hpp"
#include <algorithm>

namespace nexus::enterprise {

EnterpriseOrgManager& EnterpriseOrgManager::instance() {
    static EnterpriseOrgManager inst;
    return inst;
}

EnterpriseOrg EnterpriseOrgManager::createOrg(const std::string& name,
                                               const std::string& domain,
                                               OrgPlan plan) {
    EnterpriseOrg org;
    org.orgId     = "org-" + std::to_string(std::hash<std::string>{}(name + domain) & 0xFFFFFF);
    org.name      = name;
    org.domain    = domain;
    org.plan      = plan;
    org.seatCount = 0;
    org.ssoEnabled  = false;
    org.scimEnabled = false;
    _orgs.push_back(org);
    return _orgs.back();
}

Department EnterpriseOrgManager::addDepartment(const std::string& orgId,
                                                const std::string& deptName,
                                                const std::string& headUserId) {
    Department dept;
    dept.departmentId = "dept-" + std::to_string(
        std::hash<std::string>{}(orgId + deptName) & 0xFFFFFF);
    dept.name       = deptName;
    dept.headUserId = headUserId;
    if (auto* org = findOrg(orgId)) org->departments.push_back(dept);
    return dept;
}

bool EnterpriseOrgManager::enableSSO(const std::string& orgId) {
    if (auto* org = findOrg(orgId)) { org->ssoEnabled = true; return true; }
    return false;
}

bool EnterpriseOrgManager::enableSCIM(const std::string& orgId) {
    if (auto* org = findOrg(orgId)) { org->scimEnabled = true; return true; }
    return false;
}

EnterpriseOrg* EnterpriseOrgManager::findOrg(const std::string& orgId) {
    auto it = std::find_if(_orgs.begin(), _orgs.end(),
                           [&](const EnterpriseOrg& o) { return o.orgId == orgId; });
    return it != _orgs.end() ? &(*it) : nullptr;
}

const std::vector<EnterpriseOrg>& EnterpriseOrgManager::allOrgs() const {
    return _orgs;
}

} // namespace nexus::enterprise
