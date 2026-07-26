#ifndef NEXUS_PROJECT_ANALYZER_HPP
#define NEXUS_PROJECT_ANALYZER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct AnalysisReport {
    size_t totalFiles{0};
    size_t totalFunctions{0};
    std::vector<std::string> circularDependencies;
    std::vector<std::string> deadCodeSymbols;
    std::string architectureSummary;
};

class ProjectAnalyzer {
public:
    static ProjectAnalyzer& instance();

    AnalysisReport analyzeWorkspace(const std::string& workspacePath);
    std::string explainCode(const std::string& codeSnippet);
    std::string explainDiagnosticError(const std::string& diagnosticOutput);

private:
    ProjectAnalyzer() = default;
};

} // namespace nexus::ai

#endif // NEXUS_PROJECT_ANALYZER_HPP
