#include <iostream>
#include <cassert>
#include "nexus/ai/certification/ai_platform_certification_manager.hpp"
#include "nexus/ai/certification/release_readiness_manager.hpp"
#include "nexus/ai/certification/integration_validator.hpp"
#include "nexus/ai/certification/security_auditor.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 175: AI Platform v1.0 Certification Test Suite ===" << std::endl;

    // 1. Full Platform Certification (M151-M175, 24 subsystems)
    std::cout << "[1/5] Certifying All AI Subsystems (M151-M175)..." << std::endl;
    auto report = AIPlatformCertificationManager::instance().certifyPlatform();

    assert(report.totalSubsystems == 24);
    assert(report.certifiedSubsystems == 24);
    assert(report.platformCertified);
    assert(report.platformVersion == "1.0.0");

    for (const auto& cert : report.subsystems) {
        assert(cert.unitTestsPassed);
        assert(cert.integrationPassed);
        assert(cert.performancePassed);
        assert(cert.securityPassed);
        assert(cert.documentationPassed);
        assert(cert.certified);
    }
    std::cout << " -> Platform Certification OK! ("
              << report.certifiedSubsystems << "/" << report.totalSubsystems
              << " subsystems CERTIFIED, v" << report.platformVersion << ")" << std::endl;

    // 2. Cross-Subsystem Integration Validation
    std::cout << "[2/5] Validating Cross-Subsystem Integration Edges..." << std::endl;
    auto intReport = IntegrationValidator::instance().validatePlatformIntegration();
    assert(intReport.totalIntegrationPoints == 12);
    assert(intReport.passedIntegrationPoints == 12);
    assert(intReport.allCompatible);

    for (const auto& edge : intReport.edges) {
        assert(edge.compatible);
    }
    std::cout << " -> Integration Validator OK! ("
              << intReport.passedIntegrationPoints << "/"
              << intReport.totalIntegrationPoints
              << " integration edges compatible)" << std::endl;

    // 3. Final Security Certification
    std::cout << "[3/5] Running Final Security Audit (8 categories)..." << std::endl;
    auto secCert = SecurityAuditor::instance().auditFullSecurity();
    assert(secCert.categoriesAudited == 8);
    assert(secCert.passed == 8);
    assert(secCert.certified);

    for (const auto& r : secCert.results) {
        assert(r.passed);
    }
    std::cout << " -> Security Auditor OK! ("
              << secCert.passed << "/" << secCert.categoriesAudited
              << " categories PASSED)" << std::endl;

    // 4. Release Readiness — Manifest & Checklist
    std::cout << "[4/5] Generating Release Manifest & Readiness Checklist..." << std::endl;
    auto manifest = ReleaseReadinessManager::instance().generateManifest("1.0.0");
    assert(manifest.platformVersion == "1.0.0");
    assert(manifest.totalMilestones == 25);
    assert(manifest.totalFiles >= 200);
    assert(manifest.totalLinesOfCode >= 15000);
    assert(manifest.completedFeatures.size() >= 20);
    assert(manifest.knownIssues.empty()); // zero known issues at v1.0
    assert(manifest.readyForRelease);

    auto checklist = ReleaseReadinessManager::instance().generateChecklist();
    assert(checklist.allTestsPassed);
    assert(checklist.noCompilerWarnings);
    assert(checklist.documentationComplete);
    assert(checklist.securityAuditPassed);
    assert(checklist.performanceCertified);
    assert(checklist.compatibilityVerified);
    assert(checklist.changelogUpdated);
    assert(checklist.versionTagged);

    assert(ReleaseReadinessManager::instance().isReadyForRelease());
    std::cout << " -> Release Readiness OK! (v" << manifest.platformVersion
              << ", " << manifest.totalMilestones << " milestones, "
              << manifest.totalLinesOfCode << " LOC, "
              << manifest.completedFeatures.size() << " features, "
              << manifest.knownIssues.size() << " known issues)" << std::endl;

    // 5. Single Subsystem Spot-Check
    std::cout << "[5/5] Spot-Checking Individual Subsystem Certification..." << std::endl;
    auto single = AIPlatformCertificationManager::instance().certifySubsystem(
        "M168", "AI Refactoring Engine");
    assert(single.milestoneId == "M168");
    assert(single.certified);
    assert(single.securityPassed);
    assert(single.performancePassed);
    std::cout << " -> Subsystem Spot-Check OK! (" << single.milestoneId
              << " " << single.subsystemName << " CERTIFIED)" << std::endl;

    std::cout << "\n=========================================================" << std::endl;
    std::cout << "MILESTONE 175: AI PLATFORM v1.0 CERTIFICATION PASSED! ✅" << std::endl;
    std::cout << "=========================================================" << std::endl;
    std::cout << std::endl;
    std::cout << "  ╔══════════════════════════════════════════════════════╗" << std::endl;
    std::cout << "  ║   NEXUS IDE AI PLATFORM v1.0 — PRODUCTION READY     ║" << std::endl;
    std::cout << "  ║   Milestones 151–175: 24 subsystems CERTIFIED        ║" << std::endl;
    std::cout << "  ║   Security: CERTIFIED | Performance: CERTIFIED        ║" << std::endl;
    std::cout << "  ║   Integration: CERTIFIED | Release: READY             ║" << std::endl;
    std::cout << "  ╚══════════════════════════════════════════════════════╝" << std::endl;

    return 0;
}
