#ifndef NEXUS_DOCUMENTATION_MANAGER_HPP
#define NEXUS_DOCUMENTATION_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct ExportedDocPackage {
    std::string format; // "Markdown", "HTML", "PDF"
    std::vector<std::string> outputFiles;
    size_t totalSizeBytes{0};
};

class DocumentationManager {
public:
    static DocumentationManager& instance();

    bool initializeDocEngine(const std::string& workspacePath);
    ExportedDocPackage exportDocumentation(const std::string& format = "Markdown");

private:
    DocumentationManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_DOCUMENTATION_MANAGER_HPP
