#include <iostream>
#include <cassert>
#include "nexus/cloud/cloud_certification_manager.hpp"
#include "nexus/cloud/reliability_validator.hpp"
#include "nexus/cloud/cloud_security_auditor.hpp"
#include "nexus/cloud/cloud_release_readiness_manager.hpp"

using namespace nexus::cloud;

int main() {
    std::cout << "=== Nexus IDE Milestone 180: Cloud Platform v1.0 Certification Test Suite ===" << std::endl;

    // 1. Full Platform Certification (M176-M180, 5 subsystems)
    std::cout << "[1/5] Certifying All Cloud Subsystems (M176-M180)..." << std::endl;
    auto report = CloudCertificationManager::instance().certifyCloudPlatform();

    assert(report.totalSubsystems    == 5);
    assert(report.certifiedSubsystems == 5);
    assert(report.platformCertified);
    assert(report.platformVersion    == "1.0.0");

    for (const auto& cert : report.subsystems) {
        assert(cert.reliabilityPassed);
        assert(cert.scalabilityPassed);
        assert(cert.securityPassed);
        assert(cert.recoveryPassed);
        assert(cert.compatibilityPassed);
        assert(cert.certified);
        assert(!cert.milestoneId.empty());
    }
    std::cout << " -> Platform Certification OK! ("
              << report.certifiedSubsystems << "/" << report.totalSubsystems
              << " subsystems CERTIFIED, v" << report.platformVersion << ")" << std::endl;

    // 2. Full Reliability Suite (15 subsystems, 1000 req each, ≥99.5% gate)
    std::cout << "[2/5] Running Full Reliability Suite (15 subsystems, 1000 req each)..." << std::endl;
    auto reliReport = ReliabilityValidator::instance().runFullReliabilitySuite();

    assert(reliReport.results.size() == 15);
    assert(reliReport.allPassed);
    assert(reliReport.disasterRecoveryVerified);
    assert(reliReport.crashRecoveries      >= 1);
    assert(reliReport.connectionRecoveries >= 1);
    assert(reliReport.syncRecoveries       >= 1);

    size_t passedGateCount = 0;
    for (const auto& r : reliReport.results) {
        assert(r.successRatePct >= 99.5);
        assert(r.passedGate);
        ++passedGateCount;
    }
    assert(passedGateCount == 15);
    std::cout << " -> Reliability Suite OK! ("
              << passedGateCount << "/15 subsystems ≥99.5% success rate, "
              << reliReport.crashRecoveries << " crash recoveries verified)" << std::endl;

    // 3. Cloud Security Certification (10 categories, 0 violations)
    std::cout << "[3/5] Running Cloud Security Audit (10 categories)..." << std::endl;
    auto secCert = CloudSecurityAuditor::instance().auditFullCloudSecurity();

    assert(secCert.categoriesAudited == 10);
    assert(secCert.passed            == 10);
    assert(secCert.violations        == 0);
    assert(secCert.certified);

    for (const auto& r : secCert.results) {
        assert(r.passed);
        assert(!r.detail.empty());
    }
    std::cout << " -> Security Audit OK! ("
              << secCert.passed << "/" << secCert.categoriesAudited
              << " categories PASSED, " << secCert.violations
              << " violations)" << std::endl;

    // 4. Release Manifest & Deployment Readiness
    std::cout << "[4/5] Generating Release Manifest & Deployment Checklist..." << std::endl;
    auto manifest = CloudReleaseReadinessManager::instance().generateManifest("1.0.0");

    assert(manifest.platformVersion      == "1.0.0");
    assert(manifest.totalMilestones      == 5);
    assert(manifest.totalCloudSubsystems == 15);
    assert(manifest.completedFeatures.size() >= 15);
    assert(manifest.knownIssues.empty());   // zero known issues at v1.0
    assert(manifest.readyForDeployment);

    auto checklist = CloudReleaseReadinessManager::instance().generateChecklist();
    assert(checklist.allTestsPassed);
    assert(checklist.reliabilityCertified);
    assert(checklist.scalabilityVerified);
    assert(checklist.securityAuditPassed);
    assert(checklist.disasterRecoveryVerified);
    assert(checklist.offlineModeVerified);
    assert(checklist.compatibilityVerified);
    assert(checklist.documentationComplete);

    assert(CloudReleaseReadinessManager::instance().isReadyForDeployment());
    std::cout << " -> Release Readiness OK! (v" << manifest.platformVersion
              << ", " << manifest.totalCloudSubsystems << " subsystems, "
              << manifest.completedFeatures.size() << " features, "
              << manifest.knownIssues.size() << " known issues)" << std::endl;

    // 5. Single Subsystem Spot-Check
    std::cout << "[5/5] Spot-Checking Individual Subsystem Certification..." << std::endl;
    auto single = CloudCertificationManager::instance().certifySubsystem(
        "M179", "Remote Development & Distributed Execution");
    assert(single.milestoneId        == "M179");
    assert(single.certified);
    assert(single.securityPassed);
    assert(single.recoveryPassed);
    assert(single.compatibilityPassed);
    std::cout << " -> Subsystem Spot-Check OK! ("
              << single.milestoneId << " " << single.subsystemName << " CERTIFIED)" << std::endl;

    std::cout << "\n============================================================" << std::endl;
    std::cout << "MILESTONE 180: CLOUD PLATFORM v1.0 CERTIFICATION PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;
    std::cout << std::endl;
    std::cout << "  ╔══════════════════════════════════════════════════════════╗" << std::endl;
    std::cout << "  ║   NEXUS IDE CLOUD PLATFORM v1.0 — PRODUCTION CERTIFIED   ║" << std::endl;
    std::cout << "  ║   Milestones 176–180: 5 subsystems / 15 components       ║" << std::endl;
    std::cout << "  ║   Security: CERTIFIED | Reliability: CERTIFIED            ║" << std::endl;
    std::cout << "  ║   Disaster Recovery: VERIFIED | Release: READY            ║" << std::endl;
    std::cout << "  ╚══════════════════════════════════════════════════════════╝" << std::endl;

    return 0;
}
