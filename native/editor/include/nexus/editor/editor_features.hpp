#ifndef NEXUS_EDITOR_FEATURES_HPP
#define NEXUS_EDITOR_FEATURES_HPP

#include <string>
#include <vector>

namespace nexus::editor {

enum class TokenType {
    KEYWORD,
    IDENTIFIER,
    STRING_LITERAL,
    NUMBER_LITERAL,
    COMMENT,
    OPERATOR
};

struct SyntaxToken {
    TokenType type;
    std::size_t start;
    std::size_t length;
};

class SyntaxHighlighter {
public:
    std::vector<SyntaxToken> highlight(const std::string& code);
};

class CodeFoldingEngine {
public:
    std::vector<std::pair<std::size_t, std::size_t>> calculateFoldRanges(const std::string& code);
};

class SearchReplaceEngine {
public:
    std::vector<std::size_t> findMatches(const std::string& buffer, const std::string& query);
    std::string replaceAll(const std::string& buffer, const std::string& query, const std::string& replacement);
};

} // namespace nexus::editor

#endif // NEXUS_EDITOR_FEATURES_HPP
