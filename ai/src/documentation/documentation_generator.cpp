#include "nexus/ai/documentation/documentation_generator.hpp"

namespace nexus::ai {

DocumentationGenerator& DocumentationGenerator::instance() {
    static DocumentationGenerator inst;
    return inst;
}

GeneratedDocument DocumentationGenerator::generateReadme(const std::string& projectName) {
    GeneratedDocument doc;
    doc.filename = "README.md";
    doc.requiresApproval = true;
    doc.content =
        "# " + projectName + "\n\n"
        "## Overview\n"
        "Production AI-powered IDE built with C++20 and Qt6.\n\n"
        "## Features\n"
        "- Multi-model AI inference (Local & Cloud)\n"
        "- Autonomous debugging and root cause analysis\n"
        "- Safe code refactoring with user approval gates\n"
        "- MCP protocol integration\n\n"
        "## Build\n"
        "```bash\ncmake -B build && cmake --build build\n```\n";
    return doc;
}

GeneratedDocument DocumentationGenerator::generateChangelog(const std::vector<std::string>& commits) {
    GeneratedDocument doc;
    doc.filename = "CHANGELOG.md";
    doc.requiresApproval = true;
    doc.content = "# Changelog\n\n## [Unreleased]\n";
    for (const auto& commit : commits) {
        doc.content += "- " + commit + "\n";
    }
    return doc;
}

GeneratedDocument DocumentationGenerator::generateApiDoc(const std::string& headerFilePath) {
    GeneratedDocument doc;
    doc.filename = "API.md";
    doc.requiresApproval = true;
    doc.content =
        "# API Reference — " + headerFilePath + "\n\n"
        "## Classes\n\n"
        "### `nexus::ai::AIRuntimeManager`\n"
        "Singleton runtime manager for AI provider lifecycle and inference dispatch.\n\n"
        "#### Methods\n"
        "- `bool initialize()` — Initialize the active provider\n"
        "- `bool shutdown()` — Gracefully shut down the active provider\n"
        "- `std::string generate(const GenerationRequest&)` — Run inference\n";
    return doc;
}

} // namespace nexus::ai
