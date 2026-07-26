#include "nexus/ai/documentation/documentation_manager.hpp"

namespace nexus::ai {

DocumentationManager& DocumentationManager::instance() {
    static DocumentationManager inst;
    return inst;
}

bool DocumentationManager::initializeDocEngine(const std::string& workspacePath) {
    (void)workspacePath;
    return true;
}

ExportedDocPackage DocumentationManager::exportDocumentation(const std::string& format) {
    ExportedDocPackage pkg;
    pkg.format = format;
    if (format == "Markdown") {
        pkg.outputFiles = {"README.md", "API.md", "CHANGELOG.md", "ARCHITECTURE.md"};
        pkg.totalSizeBytes = 128000;
    } else if (format == "HTML") {
        pkg.outputFiles = {"index.html", "api.html", "architecture.html"};
        pkg.totalSizeBytes = 512000;
    } else {
        pkg.outputFiles = {"nexus-ide-docs.pdf"};
        pkg.totalSizeBytes = 2048000;
    }
    return pkg;
}

} // namespace nexus::ai
