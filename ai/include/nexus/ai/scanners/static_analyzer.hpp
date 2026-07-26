#ifndef NEXUS_STATIC_ANALYZER_HPP
#define NEXUS_STATIC_ANALYZER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct VulnerabilityFinding {
    std::string ruleId;
    std::string severity; // "CRITICAL", "HIGH", "MEDIUM", "LOW"
    std::string description;
    std::string filePath;
    size_t lineNumber{0};
    std::string remediationGuidance;
};

class StaticAnalyzer {
public:
    static StaticAnalyzer& instance();

    std::vector<VulnerabilityFinding> scanCodebase(const std::string& workspacePath);

private:
    StaticAnalyzer() = default;
};

} // namespace nexus::ai

#endif // NEXUS_STATIC_ANALYZER_HPP
