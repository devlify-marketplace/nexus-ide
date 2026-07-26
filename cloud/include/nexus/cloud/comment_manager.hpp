#ifndef NEXUS_COMMENT_MANAGER_HPP
#define NEXUS_COMMENT_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

struct CodeComment {
    std::string commentId;
    std::string authorId;
    std::string filePath;
    size_t lineNumber{0};
    std::string body;
    bool resolved{false};
    std::string mentionedAccountId; // empty if no mention
};

class CommentManager {
public:
    static CommentManager& instance();

    CodeComment addComment(const std::string& workspaceId,
                            const std::string& authorId,
                            const std::string& filePath,
                            size_t lineNumber,
                            const std::string& body);
    bool resolveComment(const std::string& commentId);
    std::vector<CodeComment> listComments(const std::string& workspaceId,
                                           const std::string& filePath);

private:
    CommentManager() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_COMMENT_MANAGER_HPP
