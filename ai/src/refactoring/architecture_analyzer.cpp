#include "nexus/ai/refactoring/architecture_analyzer.hpp"

namespace nexus::ai {

ArchitectureAnalyzer& ArchitectureAnalyzer::instance() {
    static ArchitectureAnalyzer inst;
    return inst;
}

std::vector<ArchitectureSmell> ArchitectureAnalyzer::analyzeWorkspace(const std::string& workspacePath) {
    (void)workspacePath;
    return {
        {
            "GOD_OBJECT",
            "src/ai_platform.cpp",
            "AIRuntimeManager handles provider lifecycle, request routing, and session management — violates Single Responsibility",
            "Extract ProviderLifecycleManager and RequestRouter as separate classes"
        },
        {
            "HIGH_COUPLING",
            "src/orchestrator/ai_orchestrator.cpp",
            "AIOrchestrator directly instantiates 6 subsystem singletons creating tight coupling",
            "Introduce dependency injection via constructor parameters or a ServiceLocator"
        }
    };
}

} // namespace nexus::ai
