#include "nexus/ui/main_window.hpp"

namespace nexus::ui {

ActivityBar::ActivityBar() : m_width(50), m_visible(true) {}
SidebarPanel::SidebarPanel() : m_width(220), m_visible(true) {}
EditorViewport::EditorViewport() : m_activeTab("main.cpp"), m_visible(true) {}
TerminalPanel::TerminalPanel() : m_height(150), m_visible(true) {}

NexusMainWindow::NexusMainWindow() : m_windowTitle("Nexus IDE v1.0 — Native C++20 Development Platform") {}

bool NexusMainWindow::isInitialized() const {
    return m_activityBar.isVisible() && m_sidebar.isVisible() && m_editorViewport.isVisible() && m_terminalPanel.isVisible();
}

} // namespace nexus::ui
