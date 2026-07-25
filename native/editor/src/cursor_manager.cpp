#include "nexus/editor/cursor_manager.hpp"

namespace nexus::editor {

CursorManager::CursorManager() {
    m_cursors.push_back({0, 0});
}

void CursorManager::addCursor(std::size_t line, std::size_t column) {
    m_cursors.push_back({line, column});
}

void CursorManager::clearCursors() {
    m_cursors.clear();
    m_cursors.push_back({0, 0});
}

} // namespace nexus::editor
