#include "nexus/cloud/comment_manager.hpp"

namespace nexus::cloud {

CommentManager& CommentManager::instance() {
    static CommentManager inst;
    return inst;
}

CodeComment CommentManager::addComment(const std::string& workspaceId,
                                        const std::string& authorId,
                                        const std::string& filePath,
                                        size_t lineNumber,
                                        const std::string& body) {
    (void)workspaceId;
    CodeComment comment;
    comment.commentId   = "cmt-" + authorId + "-" + std::to_string(lineNumber);
    comment.authorId    = authorId;
    comment.filePath    = filePath;
    comment.lineNumber  = lineNumber;
    comment.body        = body;
    comment.resolved    = false;
    return comment;
}

bool CommentManager::resolveComment(const std::string& commentId) {
    (void)commentId;
    return true;
}

std::vector<CodeComment> CommentManager::listComments(const std::string& workspaceId,
                                                        const std::string& filePath) {
    (void)workspaceId;
    return {
        {"cmt-alice-42", "dev-alice", filePath, 42, "This loop could be vectorized.", false, ""},
        {"cmt-bob-18",   "dev-bob",   filePath, 18, "Null check missing here.",       false, "dev-alice"},
        {"cmt-carol-5",  "dev-carol", filePath,  5, "Good refactor, LGTM.",           true,  ""},
    };
}

} // namespace nexus::cloud
