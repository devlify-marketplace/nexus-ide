#include <iostream>
#include <cassert>
#include "nexus/ai/security/cybersecurity_manager.hpp"
#include "nexus/ai/scanners/static_analyzer.hpp"
#include "nexus/ai/scanners/secret_scanner.hpp"
#include "nexus/ai/scanners/dependency_scanner.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 164: AI Cybersecurity Platform Test Suite ===" << std::endl;

    // 1. Static SAST Code Analysis
    std::cout << "[1/4] Testing SAST Static Vulnerability Scanner..." << std::endl;
    auto vulns = StaticAnalyzer::instance().scanCodebase(".");
    assert(vulns.size() >= 2);
    assert(vulns[0].severity == "HIGH");
    assert(!vulns[0].remediationGuidance.empty());
    std::cout << " -> SAST Static Analyzer OK!" << std::endl;

    // 2. Secret & API Key Detection
    std::cout << "[2/4] Testing Secret Scanner with Masked Output Reporting..." << std::endl;
    auto secrets = SecretScanner::instance().scanForSecrets(".");
    assert(secrets.size() >= 2);
    assert(secrets[0].maskedValue.find("****") != std::string::npos);
    std::cout << " -> Secret Scanner OK!" << std::endl;

    // 3. Dependency Vulnerability Audit
    std::cout << "[3/4] Testing Dependency CVE Vulnerability Audit..." << std::endl;
    auto deps = DependencyScanner::instance().auditDependencies("CMakeLists.txt");
    assert(deps.size() >= 2);
    assert(!deps[0].cveId.empty());
    std::cout << " -> Dependency CVE Scanner OK!" << std::endl;

    // 4. Consolidated Security Audit Report
    std::cout << "[4/4] Testing Consolidated Security Audit Report Generator..." << std::endl;
    auto report = CybersecurityManager::instance().runFullSecurityAudit(".");
    assert(report.totalVulnerabilities == vulns.size());
    assert(report.totalSecretsFound == secrets.size());
    assert(report.totalVulnerableDependencies == deps.size());
    assert(report.overallRiskScore > 0.0);
    std::cout << " -> Consolidated Security Audit Report OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 164: AI CYBERSECURITY PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
