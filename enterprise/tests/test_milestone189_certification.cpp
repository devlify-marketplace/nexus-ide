#include <iostream>
#include <cassert>
#include <algorithm>
#include "nexus/enterprise/certification/enterprise_certification_manager.hpp"
#include "nexus/enterprise/certification/enterprise_security_auditor.hpp"
#include "nexus/enterprise/certification/enterprise_reliability_manager.hpp"
#include "nexus/enterprise/certification/enterprise_release_readiness.hpp"

using namespace nexus::enterprise::certification;

int main() {
    std::cout << "=== Nexus IDE Milestone 189: Enterprise Platform v1.0 Certification ===" << std::endl;

    // 1. Platform Certification (M186–M189) ───────────────────────────────
    std::cout << "[1/4] Testing EnterpriseCertificationManager..." << std::endl;
    auto& certMgr = EnterpriseCertificationManager::instance();

    auto report = certMgr.certifyPlatform();
    assert(report.totalMilestones     == 4);
    assert(report.certifiedMilestones == 4);
    assert(report.platformCertified);
    assert(report.platformVersion     == "1.0.0");
    assert(report.milestones.size()   == 4);

    // All 6 dimensions certified on every milestone
    for (const auto& m : report.milestones) {
        assert(m.certified);
        assert(!m.milestoneId.empty());
        assert(!m.subsystemName.empty());
        for (const auto dim : {
                EnterpriseCertDimension::security,
                EnterpriseCertDimension::reliability,
                EnterpriseCertDimension::performance,
                EnterpriseCertDimension::compliance,
                EnterpriseCertDimension::scalability,
                EnterpriseCertDimension::devOps }) {
            assert(m.dimensionResults.at(dim) == true);
        }
    }

    // Milestone IDs cover M186–M189
    const std::vector<std::string> expectedIds = {"M186","M187","M188","M189"};
    for (const auto& expected : expectedIds) {
        const bool found = std::any_of(
            report.milestones.begin(), report.milestones.end(),
            [&](const auto& m) { return m.milestoneId == expected; });
        assert(found);
    }

    // Spot-check M187 security subsystem
    auto m187cert = certMgr.certifyMilestone("M187",
        "Enterprise Security (Zero Trust, Secrets, Certs, Compliance, Threats)");
    assert(m187cert.certified);
    assert(m187cert.dimensionResults.at(EnterpriseCertDimension::security));

    std::cout << " -> EnterpriseCertificationManager OK! "
                 "(4/4 milestones certified, 6 dimensions each)" << std::endl;

    // 2. Security Audit (12/12 checks, 0 violations) ──────────────────────
    std::cout << "[2/4] Testing EnterpriseSecurityAuditorV2 (12 security checks)..." << std::endl;
    auto& secAudit = EnterpriseSecurityAuditorV2::instance();

    auto secCert = secAudit.auditEnterpriseSecurity();
    assert(secCert.totalChecks  == 12);
    assert(secCert.passedChecks == 12);
    assert(secCert.violations   == 0);
    assert(secCert.certified);

    for (const auto& c : secCert.checks) {
        assert(c.passed);
        assert(!c.category.empty());
        assert(!c.detail.empty());
    }

    // Zero Trust must be explicitly audited
    const bool ztFound = std::any_of(secCert.checks.begin(), secCert.checks.end(),
        [](const auto& c) {
            return c.category.find("Zero Trust") != std::string::npos;
        });
    assert(ztFound);

    // Compliance automation must be explicitly audited
    const bool compFound = std::any_of(secCert.checks.begin(), secCert.checks.end(),
        [](const auto& c) {
            return c.category.find("Compliance") != std::string::npos;
        });
    assert(compFound);

    std::cout << " -> EnterpriseSecurityAuditorV2 OK! "
                 "(12/12 checks passed, 0 violations)" << std::endl;

    // 3. Reliability Suite (15/15 scenarios, 15/15 components) ───────────
    std::cout << "[3/4] Testing EnterpriseReliabilityManager (15 scenarios)..." << std::endl;
    auto& relMgr = EnterpriseReliabilityManager::instance();

    auto relReport = relMgr.runFullSuite();
    assert(relReport.reliabilityResults.size()  == 15);
    assert(relReport.compatibilityResults.size() == 15);
    assert(relReport.allReliabilityPassed);
    assert(relReport.allCompatibilityPassed);

    for (const auto& r : relReport.reliabilityResults) {
        assert(r.passedGate);
        assert(r.successRatePct >= 99.5);
        assert(!r.scenario.empty());
    }

    for (const auto& c : relReport.compatibilityResults) {
        assert(c.compatible);
        assert(!c.component.empty());
        assert(!c.layer.empty());
    }

    // Spot-check layers
    const std::vector<std::string> expectedLayers = {"Foundation","Security","DevOps"};
    for (const auto& layer : expectedLayers) {
        const bool found = std::any_of(
            relReport.compatibilityResults.begin(),
            relReport.compatibilityResults.end(),
            [&](const auto& c) { return c.layer == layer; });
        assert(found);
    }

    std::cout << " -> EnterpriseReliabilityManager OK! "
                 "(15 scenarios >=99.5%, 15 components compatible)" << std::endl;

    // 4. Release Readiness (14/14 gates, manifest) ────────────────────────
    std::cout << "[4/4] Testing EnterpriseReleaseReadinessManager..." << std::endl;
    auto& rr = EnterpriseReleaseReadinessManager::instance();

    auto manifest = rr.generateManifest();
    assert(manifest.platformVersion    == "1.0.0");
    assert(manifest.totalMilestones    == 4);
    assert(manifest.totalSubsystems    == 4);
    assert(manifest.totalModules       == 19);
    assert(manifest.knownIssues.empty());
    assert(manifest.readyForDeployment);
    assert(manifest.completedFeatures.size() >= 17);

    // Features span all 4 milestone areas
    const auto featureStr = [&]() {
        std::string s;
        for (const auto& f : manifest.completedFeatures) s += f + " ";
        return s;
    }();
    assert(featureStr.find("RBAC")                    != std::string::npos);  // M186
    assert(featureStr.find("Zero Trust")              != std::string::npos);  // M187
    assert(featureStr.find("GitOps")                  != std::string::npos);  // M188
    assert(featureStr.find("Certification")           != std::string::npos);  // M189

    auto checklist = rr.generateChecklist();
    assert(checklist.organizationManagementVerified);
    assert(checklist.rbacCertified);
    assert(checklist.policyEngineCertified);
    assert(checklist.auditPlatformCertified);
    assert(checklist.zeroTrustCertified);
    assert(checklist.secretsManagementCertified);
    assert(checklist.complianceCertified);
    assert(checklist.threatDetectionCertified);
    assert(checklist.cicdPlatformCertified);
    assert(checklist.gitOpsCertified);
    assert(checklist.kubernetesCertified);
    assert(checklist.releaseManagementCertified);
    assert(checklist.disasterRecoveryCertified);
    assert(checklist.documentationComplete);
    assert(checklist.isFullyReady());

    assert(rr.isReadyForDeployment());

    std::cout << " -> EnterpriseReleaseReadinessManager OK! "
                 "(14/14 gates, manifest v1.0.0, 0 known issues)" << std::endl;

    std::cout << "\n============================================================" << std::endl;
    std::cout << "MILESTONE 189: ENTERPRISE PLATFORM v1.0 CERTIFICATION PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;
    return 0;
}
