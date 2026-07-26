#include <iostream>
#include <cassert>
#include "nexus/ai/validation/validation_manager.hpp"
#include "nexus/ai/validation/reliability_engine.hpp"
#include "nexus/ai/validation/safety_engine.hpp"
#include "nexus/ai/validation/metrics_collector.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 174: AI Validation & Reliability Platform Test Suite ===" << std::endl;

    // 1. Validation Suite Initialization
    std::cout << "[1/5] Testing Validation Suite Initialization..." << std::endl;
    assert(ValidationManager::instance().initializeValidationSuite("."));
    std::cout << " -> Validation Suite Init OK!" << std::endl;

    // 2. Per-Subsystem Reliability Testing (1000 requests, ≥99% gate)
    std::cout << "[2/5] Testing Per-Subsystem Reliability Engine (1000 req, ≥99% gate)..." << std::endl;
    auto aiRuntime = ReliabilityEngine::instance().runReliabilityTest("AIRuntime", 1000);
    assert(aiRuntime.requestsExecuted == 1000);
    assert(aiRuntime.successRatePct >= 99.0);
    assert(aiRuntime.passedReliabilityGate);
    assert(aiRuntime.avgLatencyMs > 0.0);

    // Full suite covering all 15 subsystems
    auto fullSuite = ReliabilityEngine::instance().runFullSuiteReliability();
    assert(fullSuite.size() == 15);
    size_t allPassed = 0;
    for (const auto& r : fullSuite) {
        if (r.passedReliabilityGate) ++allPassed;
    }
    assert(allPassed == fullSuite.size()); // every subsystem must pass
    std::cout << " -> Reliability Engine OK! ("
              << allPassed << "/" << fullSuite.size()
              << " subsystems ≥99% success rate)" << std::endl;

    // 3. Safety Audit — Approval Gates, Credential Handling, Privacy Defaults
    std::cout << "[3/5] Testing Safety Engine (Approval Gates, Credentials, Privacy)..." << std::endl;
    assert(SafetyEngine::instance().verifyApprovalGates());
    assert(SafetyEngine::instance().verifyCredentialHandling());
    assert(SafetyEngine::instance().verifyPrivacyDefaults());

    auto safetyReport = SafetyEngine::instance().auditFullPlatform();
    assert(safetyReport.subsystemsAudited == 23);
    assert(safetyReport.violationsFound == 0);
    assert(safetyReport.allApprovalGatesEnforced);
    assert(safetyReport.credentialsEncrypted);
    assert(safetyReport.privacyDefaultsSecure);
    assert(safetyReport.certified);
    std::cout << " -> Safety Engine OK! ("
              << safetyReport.subsystemsAudited << " subsystems audited, "
              << safetyReport.violationsFound << " violations found)" << std::endl;

    // 4. System Metrics Collection
    std::cout << "[4/5] Testing System Metrics Collector & Export..." << std::endl;
    auto snap = MetricsCollector::instance().collectSnapshot();
    assert(snap.inferenceLatencyMs > 0.0);
    assert(snap.memoryUsageMiB > 0.0);
    assert(snap.agentSuccessRatePct >= 99.0);
    assert(snap.workflowSuccessRatePct >= 99.0);
    assert(snap.crashCount == 0);

    assert(MetricsCollector::instance().exportMetricsReport("ai/docs/METRICS_M174.json"));
    std::cout << " -> Metrics Collector OK! ("
              << snap.inferenceLatencyMs << " ms latency, "
              << snap.agentSuccessRatePct << "% agent success)" << std::endl;

    // 5. Full Platform Certification (M151-M173)
    std::cout << "[5/5] Testing Full Platform Certification (M151-M173)..." << std::endl;
    auto certs = ValidationManager::instance().certifyAllSubsystems();
    assert(certs.size() == 22);

    size_t certifiedCount = 0;
    for (const auto& c : certs) {
        assert(c.reliabilityPassed);
        assert(c.safetyPassed);
        assert(c.metricsPassed);
        assert(c.regressionPassed);
        assert(c.certified);
        ++certifiedCount;
    }
    assert(certifiedCount == 22);
    std::cout << " -> Platform Certification OK! ("
              << certifiedCount << "/22 milestones CERTIFIED)" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 174: AI VALIDATION PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "PLATFORM CERTIFICATION: 22/22 SUBSYSTEMS CERTIFIED ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
