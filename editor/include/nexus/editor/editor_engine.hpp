#ifndef NEXUS_EDITOR_ENGINE_HPP
#define NEXUS_EDITOR_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::editor {

class TextBufferEngine {
public:
    explicit TextBufferEngine(std::string text);
    void insert(std::size_t offset, const std::string& str);
    [[nodiscard]] std::string getText() const;
private:
    std::string m_text;
};

class CursorEngine {
public:
    void addCursor(std::size_t line, std::size_t col) { m_cursors.push_back({line, col}); }
    [[nodiscard]] std::size_t count() const { return m_cursors.size(); }
private:
    struct Caret { std::size_t line; std::size_t col; };
    std::vector<Caret> m_cursors{{0, 0}};
};

class SearchEngine {
public:
    std::vector<std::size_t> findMatches(const std::string& buffer, const std::string& query);
};

class AutoCompleteFramework {
public:
    void registerProvider(const std::string& name) { m_providers.push_back(name); }
    [[nodiscard]] std::size_t getProviderCount() const { return m_providers.size(); }
private:
    std::vector<std::string> m_providers;
};

class CodeFoldingEngine {
public:
    std::vector<std::pair<std::size_t, std::size_t>> getFoldRegions(const std::string& code);
};

} // namespace nexus::editor

#endif // NEXUS_EDITOR_ENGINE_HPP
