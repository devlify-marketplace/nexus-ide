#ifndef NEXUS_CURSOR_MANAGER_HPP
#define NEXUS_CURSOR_MANAGER_HPP

#include <vector>
#include <cstddef>

namespace nexus::editor {

struct Cursor {
    std::size_t line;
    std::size_t column;
};

class CursorManager {
public:
    CursorManager();

    void addCursor(std::size_t line, std::size_t column);
    void clearCursors();
    [[nodiscard]] const std::vector<Cursor>& getCursors() const { return m_cursors; }

private:
    std::vector<Cursor> m_cursors;
};

} // namespace nexus::editor

#endif // NEXUS_CURSOR_MANAGER_HPP
