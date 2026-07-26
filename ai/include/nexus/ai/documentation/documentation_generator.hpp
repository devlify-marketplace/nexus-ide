#ifndef NEXUS_DOCUMENTATION_GENERATOR_HPP
#define NEXUS_DOCUMENTATION_GENERATOR_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct GeneratedDocument {
    std::string filename;   // "README.md", "CHANGELOG.md", "API.md"
    std::string content;
    bool requiresApproval{true};
};

class DocumentationGenerator {
public:
    static DocumentationGenerator& instance();

    GeneratedDocument generateReadme(const std::string& projectName);
    GeneratedDocument generateChangelog(const std::vector<std::string>& commits);
    GeneratedDocument generateApiDoc(const std::string& headerFilePath);

private:
    DocumentationGenerator() = default;
};

} // namespace nexus::ai

#endif // NEXUS_DOCUMENTATION_GENERATOR_HPP
