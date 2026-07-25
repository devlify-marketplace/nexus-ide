#include "nexus/ui/editor_window.hpp"

namespace nexus::ui {

EditorWindow::EditorWindow(std::string filePath)
    : m_filePath(std::move(filePath)) {}

void EditorWindow::openFile(const std::string& path) {
    m_filePath = path;
}

void EditorWindow::setContent(const std::string& content) {
    m_content = content;
}

} // namespace nexus::ui
