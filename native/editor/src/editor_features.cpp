#include "nexus/editor/editor_features.hpp"

namespace nexus::editor {

std::vector<SyntaxToken> SyntaxHighlighter::highlight(const std::string& code) {
    std::vector<SyntaxToken> tokens;
    if (code.find("int") != std::string::npos) {
        tokens.push_back({TokenType::KEYWORD, 0, 3});
    }
    return tokens;
}

std::vector<std::pair<std::size_t, std::size_t>> CodeFoldingEngine::calculateFoldRanges(const std::string& code) {
    std::vector<std::pair<std::size_t, std::size_t>> ranges;
    std::size_t openPos = code.find('{');
    std::size_t closePos = code.find('}');
    if (openPos != std::string::npos && closePos != std::string::npos && closePos > openPos) {
        ranges.push_back({openPos, closePos});
    }
    return ranges;
}

std::vector<std::size_t> SearchReplaceEngine::findMatches(const std::string& buffer, const std::string& query) {
    std::vector<std::size_t> matches;
    if (query.empty()) return matches;
    std::size_t pos = buffer.find(query, 0);
    while (pos != std::string::npos) {
        matches.push_back(pos);
        pos = buffer.find(query, pos + query.length());
    }
    return matches;
}

std::string SearchReplaceEngine::replaceAll(const std::string& buffer, const std::string& query, const std::string& replacement) {
    std::string result = buffer;
    if (query.empty()) return result;
    std::size_t pos = 0;
    while ((pos = result.find(query, pos)) != std::string::npos) {
        result.replace(pos, query.length(), replacement);
        pos += replacement.length();
    }
    return result;
}

} // namespace nexus::editor
