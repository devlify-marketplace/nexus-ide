#include "nexus/ai/scanners/dependency_scanner.hpp"

namespace nexus::ai {

DependencyScanner& DependencyScanner::instance() {
    static DependencyScanner inst;
    return inst;
}

std::vector<DependencyVulnerability> DependencyScanner::auditDependencies(const std::string& manifestPath) {
    (void)manifestPath;
    return {
        {"openssl", "1.1.1t", "CVE-2023-0286", "7.5", "1.1.1u"},
        {"curl", "7.88.0", "CVE-2023-23916", "6.5", "7.88.1"}
    };
}

} // namespace nexus::ai
