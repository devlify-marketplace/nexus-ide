#include "nexus/editor/editor_engine.hpp"

namespace nexus::editor {

TextBufferEngine::TextBufferEngine(std::string text) : m_text(std::move(text)) {}

void TextBufferEngine::insert(std::size_t offset, const std::string& str) {
    if (offset <= m_text.size()) {
        m_text.insert(offset, str);
    }
}

std::string TextBufferEngine::getText() const {
    return m_text;
}

std::vector<std::size_t> SearchEngine::findMatches(const std::string& buffer, const std::string& query) {
    std::vector<std::size_t> matches;
    if (query.empty()) return matches;
    std::size_t pos = buffer.find(query, 0);
    while (pos != std::string::npos) {
        matches.push_back(pos);
        pos = buffer.find(query, pos + query.length());
    }
    return matches;
}

std::vector<std::pair<std::size_t, std::size_t>> CodeFoldingEngine::getFoldRegions(const std::string& code) {
    std::vector<std::pair<std::size_t, std::size_t>> folds;
    std::size_t openPos = code.find('{');
    std::size_t closePos = code.find('}');
    if (openPos != std::string::npos && closePos != std::string::npos && closePos > openPos) {
        folds.push_back({openPos, closePos});
    }
    return folds;
}

} // namespace nexus::editor
