#include "nexus/quality/quality_assurance_manager.hpp"
#include <algorithm>
#include <numeric>

namespace nexus::quality {

// ── QualityAssuranceManager ───────────────────────────────────────────────────

QualityAssuranceManager& QualityAssuranceManager::instance() {
    static QualityAssuranceManager inst;
    return inst;
}

QAGate QualityAssuranceManager::addGate(const std::string& gate,
                                          QADomain domain,
                                          bool passed,
                                          const std::string& detail) {
    return QAGate{gate, domain, passed, detail};
}

QAModuleResult QualityAssuranceManager::validateModule(
    const std::string& module, QADomain domain,
    int totalChecks, int passedChecks) {

    QAModuleResult r;
    r.module       = module;
    r.domain       = domain;
    r.totalChecks  = totalChecks;
    r.passedChecks = passedChecks;
    r.certified    = passedChecks == totalChecks;
    _modules.push_back(r);
    return r;
}

QAReport QualityAssuranceManager::generateReport(
    const std::string& version,
    const std::vector<QAGate>& gates) {

    QAReport r;
    r.version      = version;
    r.gates        = gates;
    r.modules      = _modules;
    r.totalGates   = static_cast<int>(gates.size());
    r.passedGates  = static_cast<int>(std::count_if(
        gates.begin(), gates.end(),
        [](const QAGate& g) { return g.passed; }));
    r.overallPassed = r.passedGates == r.totalGates;
    return r;
}

const std::vector<QAModuleResult>& QualityAssuranceManager::allModules() const {
    return _modules;
}

size_t QualityAssuranceManager::passedModuleCount() const {
    return static_cast<size_t>(std::count_if(
        _modules.begin(), _modules.end(),
        [](const QAModuleResult& m) { return m.certified; }));
}

// ── StaticAnalysisManager ─────────────────────────────────────────────────────

StaticAnalysisManager& StaticAnalysisManager::instance() {
    static StaticAnalysisManager inst;
    return inst;
}

StaticAnalysisReport StaticAnalysisManager::runAnalysis(
    AnalysisTool tool,
    int filesScanned,
    const std::vector<AnalysisFinding>& findings) {

    StaticAnalysisReport r;
    r.tool              = tool;
    switch (tool) {
        case AnalysisTool::clangTidy:            r.toolName = "clang-tidy";       break;
        case AnalysisTool::cppcheck:             r.toolName = "cppcheck";         break;
        case AnalysisTool::compilerDiagnostics:  r.toolName = "g++/clang++ -Wall";break;
        default:                                 r.toolName = "custom";           break;
    }
    r.filesScanned = filesScanned;
    r.findingsTotal = static_cast<int>(findings.size());
    r.findingsSuppressed = static_cast<int>(std::count_if(
        findings.begin(), findings.end(),
        [](const AnalysisFinding& f) { return f.isSuppressed; }));
    r.findingsActionable = r.findingsTotal - r.findingsSuppressed;
    r.clean = r.findingsActionable == 0;
    _reports.push_back(r);
    return r;
}

const std::vector<StaticAnalysisReport>& StaticAnalysisManager::allReports() const {
    return _reports;
}

bool StaticAnalysisManager::allToolsClean() const {
    return !_reports.empty() && std::all_of(
        _reports.begin(), _reports.end(),
        [](const StaticAnalysisReport& r) { return r.clean; });
}

// ── CompilerValidationManager ─────────────────────────────────────────────────

CompilerValidationManager& CompilerValidationManager::instance() {
    static CompilerValidationManager inst;
    return inst;
}

CompilationResult CompilerValidationManager::recordCompilation(
    const std::string& target,
    const std::string& standard,
    int warnings, int errors, bool compiled) {

    CompilationResult r;
    r.target       = target;
    r.standard     = standard;
    r.warningCount = warnings;
    r.errorCount   = errors;
    r.compiled     = compiled;
    _results.push_back(r);
    return r;
}

const std::vector<CompilationResult>& CompilerValidationManager::allResults() const {
    return _results;
}

bool CompilerValidationManager::allTargetsClean() const {
    return !_results.empty() && std::all_of(
        _results.begin(), _results.end(),
        [](const CompilationResult& r) {
            return r.compiled && r.warningCount == 0 && r.errorCount == 0;
        });
}

size_t CompilerValidationManager::compiledCount() const {
    return static_cast<size_t>(std::count_if(
        _results.begin(), _results.end(),
        [](const CompilationResult& r) { return r.compiled; }));
}

} // namespace nexus::quality
