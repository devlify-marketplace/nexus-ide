#ifndef NEXUS_DOCUMENTATION_VALIDATOR_HPP
#define NEXUS_DOCUMENTATION_VALIDATOR_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct DocumentationIssue {
    std::string issueType; // "OUTDATED", "BROKEN_LINK", "MISSING_API_REF"
    std::string filePath;
    size_t lineNumber{0};
    std::string description;
};

class DocumentationValidator {
public:
    static DocumentationValidator& instance();

    std::vector<DocumentationIssue> validateWorkspaceDocs(const std::string& workspacePath);

private:
    DocumentationValidator() = default;
};

} // namespace nexus::ai

#endif // NEXUS_DOCUMENTATION_VALIDATOR_HPP
