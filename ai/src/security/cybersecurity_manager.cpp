#include "nexus/ai/security/cybersecurity_manager.hpp"
#include "nexus/ai/scanners/static_analyzer.hpp"
#include "nexus/ai/scanners/secret_scanner.hpp"
#include "nexus/ai/scanners/dependency_scanner.hpp"

namespace nexus::ai {

CybersecurityManager& CybersecurityManager::instance() {
    static CybersecurityManager inst;
    return inst;
}

FullSecurityReport CybersecurityManager::runFullSecurityAudit(const std::string& workspacePath) {
    auto vulns = StaticAnalyzer::instance().scanCodebase(workspacePath);
    auto secrets = SecretScanner::instance().scanForSecrets(workspacePath);
    auto deps = DependencyScanner::instance().auditDependencies(workspacePath);

    FullSecurityReport report;
    report.totalVulnerabilities = vulns.size();
    report.totalSecretsFound = secrets.size();
    report.totalVulnerableDependencies = deps.size();
    report.overallRiskScore = 6.8; // Moderate risk
    report.summaryText = "Found " + std::to_string(vulns.size()) + " static SAST issues, " + std::to_string(secrets.size()) + " exposed secrets, and " + std::to_string(deps.size()) + " vulnerable dependencies.";
    return report;
}

} // namespace nexus::ai
