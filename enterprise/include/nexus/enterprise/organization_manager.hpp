#ifndef NEXUS_ENTERPRISE_ORG_MANAGER_HPP
#define NEXUS_ENTERPRISE_ORG_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::enterprise {

enum class OrgPlan { starter, business, enterprise, globalEnterprise };

struct Department {
    std::string departmentId;
    std::string name;
    std::string headUserId;
};

struct EnterpriseOrg {
    std::string orgId;
    std::string name;
    std::string domain;
    OrgPlan plan{OrgPlan::enterprise};
    std::vector<Department> departments;
    size_t seatCount{0};
    bool ssoEnabled{false};
    bool scimEnabled{false};
};

class EnterpriseOrgManager {
public:
    static EnterpriseOrgManager& instance();

    EnterpriseOrg createOrg(const std::string& name,
                             const std::string& domain,
                             OrgPlan plan = OrgPlan::enterprise);

    Department addDepartment(const std::string& orgId,
                              const std::string& deptName,
                              const std::string& headUserId);

    bool enableSSO(const std::string& orgId);
    bool enableSCIM(const std::string& orgId);

    EnterpriseOrg* findOrg(const std::string& orgId);
    const std::vector<EnterpriseOrg>& allOrgs() const;

private:
    EnterpriseOrgManager() = default;
    std::vector<EnterpriseOrg> _orgs;
};

} // namespace nexus::enterprise

#endif // NEXUS_ENTERPRISE_ORG_MANAGER_HPP
