#ifndef NEXUS_ISSUE_ASSISTANT_HPP
#define NEXUS_ISSUE_ASSISTANT_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct IssueDecomposition {
    std::string issueTitle;
    std::string priority; // "P0", "P1", "P2"
    std::vector<std::string> subtasks;
    bool isDuplicate{false};
};

class IssueAssistant {
public:
    static IssueAssistant& instance();

    IssueDecomposition decomposeIssue(const std::string& rawIssueText);

private:
    IssueAssistant() = default;
};

} // namespace nexus::ai

#endif // NEXUS_ISSUE_ASSISTANT_HPP
