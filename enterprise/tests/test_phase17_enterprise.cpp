#include <iostream>
#include <cassert>
#include "nexus/enterprise/enterprise_platform.hpp"

using namespace nexus::enterprise;

int main() {
    std::cout << "=== Nexus IDE Phase 17: Enterprise Administration Platform Test Suite ===" << std::endl;

    // 1. Organization Hierarchy Manager
    std::cout << "[1/4] Testing Multi-Tenant Organization Hierarchy..." << std::endl;
    std::string orgId = OrganizationManager::instance().createOrganization("AcmeCorp", 500);
    assert(orgId == "org-AcmeCorp");
    assert(OrganizationManager::instance().getOrganizationCount() == 1);
    std::cout << " -> Organization Manager OK!" << std::endl;

    // 2. Enterprise Security Policy Engine
    std::cout << "[2/4] Testing Global Enterprise Policy Engine..." << std::endl;
    EnterprisePolicyEngine::instance().setPolicy("ALLOW_UNAPPROVED_PLUGINS", "FALSE");
    assert(EnterprisePolicyEngine::instance().getPolicy("ALLOW_UNAPPROVED_PLUGINS") == "FALSE");
    std::cout << " -> Policy Engine OK!" << std::endl;

    // 3. AI Governance & Quota Monitor
    std::cout << "[3/4] Testing AI Governance & Local-Only Model Enforcement..." << std::endl;
    AIGovernancePlatform aiGov;
    assert(aiGov.enforceLocalAIOnly(orgId));
    assert(aiGov.getMonthlyQuotaTokens(orgId) == 10000000);
    std::cout << " -> AI Governance OK!" << std::endl;

    // 4. Enterprise License Manager
    std::cout << "[4/4] Testing Seat License Allocation Engine..." << std::endl;
    LicenseManager lic;
    assert(lic.allocateSeat(orgId, "user_1001"));
    assert(lic.getActiveSeatCount(orgId) == 1);
    std::cout << " -> License Manager OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 17: ENTERPRISE ADMINISTRATION TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
