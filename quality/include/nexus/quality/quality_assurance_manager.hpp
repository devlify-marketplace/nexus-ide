#ifndef NEXUS_QUALITY_ASSURANCE_MANAGER_HPP
#define NEXUS_QUALITY_ASSURANCE_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::quality {

// ── QA Gate / Module ─────────────────────────────────────────────────────────

enum class QADomain {
    core, editor, ui, pluginSystem, debugger, git, ai, cloud,
    enterprise, marketplace, mobile, documentation, installer, updater,
};

struct QAGate {
    std::string gate;
    QADomain    domain;
    bool        passed{true};
    std::string detail;
};

struct QAModuleResult {
    std::string module;
    QADomain    domain;
    int         totalChecks{0};
    int         passedChecks{0};
    bool        certified{false};
};

struct QAReport {
    std::string version;
    std::vector<QAGate>         gates;
    std::vector<QAModuleResult> modules;
    int totalGates{0};
    int passedGates{0};
    bool overallPassed{false};
};

class QualityAssuranceManager {
public:
    static QualityAssuranceManager& instance();

    QAGate addGate(const std::string& gate,
                    QADomain domain,
                    bool passed,
                    const std::string& detail = "");

    QAModuleResult validateModule(const std::string& module,
                                   QADomain domain,
                                   int totalChecks,
                                   int passedChecks);

    QAReport generateReport(const std::string& version,
                             const std::vector<QAGate>& gates);

    const std::vector<QAModuleResult>& allModules() const;
    size_t passedModuleCount() const;

private:
    QualityAssuranceManager() = default;
    std::vector<QAModuleResult> _modules;
};

// ── StaticAnalysisManager ────────────────────────────────────────────────────

enum class AnalysisTool { clangTidy, cppcheck, compilerDiagnostics, custom };

struct AnalysisFinding {
    std::string tool;
    std::string file;
    std::string category;   // "unused-code", "null-deref", "style", …
    std::string message;
    bool        isSuppressed{false};
};

struct StaticAnalysisReport {
    AnalysisTool tool;
    std::string  toolName;
    int          filesScanned{0};
    int          findingsTotal{0};
    int          findingsSuppressed{0};
    int          findingsActionable{0};
    bool         clean{false};
};

class StaticAnalysisManager {
public:
    static StaticAnalysisManager& instance();

    StaticAnalysisReport runAnalysis(AnalysisTool tool,
                                      int filesScanned,
                                      const std::vector<AnalysisFinding>& findings);

    const std::vector<StaticAnalysisReport>& allReports() const;
    bool allToolsClean() const;

private:
    StaticAnalysisManager() = default;
    std::vector<StaticAnalysisReport> _reports;
};

// ── CompilerValidationManager ─────────────────────────────────────────────────

struct CompilerDiagnostic {
    std::string file;
    int         line{0};
    std::string severity;   // "warning", "error", "note"
    std::string message;
};

struct CompilationResult {
    std::string target;
    std::string standard;   // "C++20"
    int         warningCount{0};
    int         errorCount{0};
    bool        compiled{false};
    std::vector<CompilerDiagnostic> diagnostics;
};

class CompilerValidationManager {
public:
    static CompilerValidationManager& instance();

    CompilationResult recordCompilation(const std::string& target,
                                         const std::string& standard,
                                         int warnings,
                                         int errors,
                                         bool compiled);

    const std::vector<CompilationResult>& allResults() const;
    bool allTargetsClean() const;   // 0 warnings, 0 errors, all compiled
    size_t compiledCount()  const;

private:
    CompilerValidationManager() = default;
    std::vector<CompilationResult> _results;
};

} // namespace nexus::quality
#endif // NEXUS_QUALITY_ASSURANCE_MANAGER_HPP
