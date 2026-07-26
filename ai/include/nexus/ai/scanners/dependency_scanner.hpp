#ifndef NEXUS_DEPENDENCY_SCANNER_HPP
#define NEXUS_DEPENDENCY_SCANNER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct DependencyVulnerability {
    std::string packageName;
    std::string currentVersion;
    std::string cveId;
    std::string cvssScore;
    std::string fixedVersion;
};

class DependencyScanner {
public:
    static DependencyScanner& instance();

    std::vector<DependencyVulnerability> auditDependencies(const std::string& manifestPath);

private:
    DependencyScanner() = default;
};

} // namespace nexus::ai

#endif // NEXUS_DEPENDENCY_SCANNER_HPP
