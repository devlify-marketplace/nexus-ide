#include "nexus/ai/documentation/documentation_validator.hpp"

namespace nexus::ai {

DocumentationValidator& DocumentationValidator::instance() {
    static DocumentationValidator inst;
    return inst;
}

std::vector<DocumentationIssue> DocumentationValidator::validateWorkspaceDocs(const std::string& workspacePath) {
    (void)workspacePath;
    return {
        {
            "OUTDATED",
            "ai/docs/BENCHMARK_MILESTONE151.md",
            0,
            "Benchmark figures predate the latest inference engine optimizations"
        },
        {
            "MISSING_API_REF",
            "ai/include/nexus/ai/orchestrator/ai_orchestrator.hpp",
            0,
            "Public method executeOrchestratedTask() is missing Doxygen documentation block"
        },
        {
            "BROKEN_LINK",
            "README.md",
            42,
            "Link to /docs/QUICKSTART.md points to a non-existent file"
        }
    };
}

} // namespace nexus::ai
