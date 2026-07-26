#include <iostream>
#include <cassert>
#include "nexus/enterprise/organization_manager.hpp"
#include "nexus/enterprise/rbac_manager.hpp"
#include "nexus/enterprise/policy_manager.hpp"
#include "nexus/enterprise/audit_manager.hpp"

using namespace nexus::enterprise;

int main() {
    std::cout << "=== Nexus IDE Milestone 186: Enterprise Platform Test Suite ===" << std::endl;

    // 1. Enterprise Org Manager ───────────────────────────────────────────
    std::cout << "[1/4] Testing EnterpriseOrgManager..." << std::endl;
    auto& orgMgr = EnterpriseOrgManager::instance();

    auto org = orgMgr.createOrg("Nexus Corp", "nexus.io", OrgPlan::enterprise);
    assert(!org.orgId.empty());
    assert(org.name        == "Nexus Corp");
    assert(org.domain      == "nexus.io");
    assert(org.plan        == OrgPlan::enterprise);
    assert(!org.ssoEnabled);
    assert(!org.scimEnabled);

    auto dept = orgMgr.addDepartment(org.orgId, "Engineering", "user-cto-001");
    assert(!dept.departmentId.empty());
    assert(dept.name       == "Engineering");
    assert(dept.headUserId == "user-cto-001");

    auto* fetched = orgMgr.findOrg(org.orgId);
    assert(fetched != nullptr);
    assert(fetched->departments.size() == 1);

    assert(orgMgr.enableSSO(org.orgId));
    assert(orgMgr.enableSCIM(org.orgId));
    assert(orgMgr.findOrg(org.orgId)->ssoEnabled);
    assert(orgMgr.findOrg(org.orgId)->scimEnabled);
    assert(orgMgr.findOrg("nonexistent") == nullptr);

    std::cout << " -> EnterpriseOrgManager OK! (org=" << org.orgId
              << ", dept=" << dept.name << ", SSO+SCIM enabled)" << std::endl;

    // 2. RBAC Manager ─────────────────────────────────────────────────────
    std::cout << "[2/4] Testing EnterpriseRBACManager (roles, assignments, permissions)..." << std::endl;
    auto& rbac = EnterpriseRBACManager::instance();

    const std::vector<RBACPermission> devPerms = {
        {"perm-ws-read",  "workspace", "read"},
        {"perm-ws-write", "workspace", "write"},
        {"perm-ai-use",   "ai",        "execute"},
        {"perm-git-push", "git",       "write"},
    };
    auto devRole = rbac.createRole("Developer", devPerms, false);
    assert(!devRole.roleId.empty());
    assert(devRole.name == "Developer");
    assert(devRole.permissions.size() == 4);

    const std::vector<RBACPermission> adminPerms = {
        {"perm-admin-all",  "*",          "*"},
        {"perm-dep-approve","deployment", "approve"},
    };
    auto adminRole = rbac.createRole("OrgAdmin", adminPerms, false);

    assert(rbac.assignRole("user-alice", devRole.roleId, org.orgId));
    assert(!rbac.assignRole("user-alice", devRole.roleId, org.orgId)); // dup
    assert(rbac.hasPermission("user-alice", "workspace", "read"));
    assert(rbac.hasPermission("user-alice", "ai", "execute"));
    assert(!rbac.hasPermission("user-alice", "deployment", "approve"));

    assert(rbac.assignRole("user-bob", adminRole.roleId, org.orgId));
    assert(rbac.hasPermission("user-bob", "deployment", "approve"));

    assert(rbac.revokeRole("user-alice", devRole.roleId, org.orgId));
    assert(!rbac.hasPermission("user-alice", "workspace", "read"));

    std::cout << " -> EnterpriseRBACManager OK! (roles=2, assign+revoke, permission checks)" << std::endl;

    // 3. Policy Manager ───────────────────────────────────────────────────
    std::cout << "[3/4] Testing EnterprisePolicyManagerV2 (create, rules, evaluate, deactivate)..." << std::endl;
    auto& polMgr = EnterprisePolicyManagerV2::instance();

    auto pwdPolicy = polMgr.createPolicy("Password Policy",
                                          EnterprisePolicyType::password,
                                          org.orgId,
                                          EnterprisePolicyEnforcement::enforced);
    assert(!pwdPolicy.policyId.empty());
    assert(pwdPolicy.active);

    const EnterprisePolicyRule rule1{"rule-minlen", "Min password length 12",
                                     "min_length >= 12", true};
    const EnterprisePolicyRule rule2{"rule-mfa",    "MFA required",
                                     "mfa == required", true};
    assert(polMgr.addRule(pwdPolicy.policyId, rule1));
    assert(polMgr.addRule(pwdPolicy.policyId, rule2));
    assert(polMgr.evaluatePolicy(pwdPolicy.policyId, R"({"min_length":14})"));

    assert(polMgr.deactivatePolicy(pwdPolicy.policyId));
    assert(!polMgr.allPolicies().front().active);
    assert(!polMgr.evaluatePolicy("pol-nonexistent", "{}"));

    auto aiPolicy = polMgr.createPolicy("AI Usage Policy",
                                         EnterprisePolicyType::aiUsage,
                                         org.orgId,
                                         EnterprisePolicyEnforcement::blocking);
    assert(aiPolicy.type == EnterprisePolicyType::aiUsage);
    assert(polMgr.allPolicies().size() >= 2);

    std::cout << " -> EnterprisePolicyManagerV2 OK! (password+AI policies, rules, eval, deactivate)" << std::endl;

    // 4. Audit Manager ────────────────────────────────────────────────────
    std::cout << "[4/4] Testing EnterpriseAuditManager (log, query, filter)..." << std::endl;
    auto& audit = EnterpriseAuditManager::instance();
    audit.clearLog();

    auto ev1 = audit.logEvent(EnterpriseAuditType::login, "user-alice",
                               "session-001", org.orgId, "Login OK", "10.0.0.1");
    auto ev2 = audit.logEvent(EnterpriseAuditType::aiRequest, "user-alice",
                               "ws-nexus-001", org.orgId, "AI code explanation");
    auto ev3 = audit.logEvent(EnterpriseAuditType::deployment, "user-bob",
                               "env-staging", org.orgId, "Deploy v1.2.0");
    auto ev4 = audit.logEvent(EnterpriseAuditType::permissionChange, "user-bob",
                               "user-alice", org.orgId, "Role revoked: Developer");

    assert(audit.totalEventCount() == 4);
    assert(!ev1.eventId.empty());
    assert(ev1.ipAddress == "10.0.0.1");
    assert(ev2.type == EnterpriseAuditType::aiRequest);

    EnterpriseAuditQuery q1; q1.orgId = org.orgId;
    assert(audit.queryEvents(q1).size() == 4);

    EnterpriseAuditQuery q2; q2.orgId = org.orgId; q2.actorId = "user-alice";
    assert(audit.queryEvents(q2).size() == 2);

    EnterpriseAuditQuery q3; q3.orgId = org.orgId;
    EnterpriseAuditType deployType = EnterpriseAuditType::deployment;
    q3.typeFilter = &deployType;
    auto deployEvents = audit.queryEvents(q3);
    assert(deployEvents.size() == 1);
    assert(deployEvents.front().actorId == "user-bob");

    std::cout << " -> EnterpriseAuditManager OK! (4 events, org/actor/type queries)" << std::endl;

    std::cout << "\n============================================================" << std::endl;
    std::cout << "MILESTONE 186: ENTERPRISE PLATFORM PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;
    return 0;
}
