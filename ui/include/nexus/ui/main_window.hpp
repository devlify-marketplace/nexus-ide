#ifndef NEXUS_UI_MAIN_WINDOW_HPP
#define NEXUS_UI_MAIN_WINDOW_HPP

#include <string>
#include <vector>

namespace nexus::ui {

class ActivityBar {
public:
    ActivityBar();
    bool isVisible() const { return m_visible; }
private:
    int m_width;
    bool m_visible;
};

class SidebarPanel {
public:
    SidebarPanel();
    bool isVisible() const { return m_visible; }
private:
    int m_width;
    bool m_visible;
};

class EditorViewport {
public:
    EditorViewport();
    bool isVisible() const { return m_visible; }
private:
    std::string m_activeTab;
    bool m_visible;
};

class TerminalPanel {
public:
    TerminalPanel();
    bool isVisible() const { return m_visible; }
private:
    int m_height;
    bool m_visible;
};

class NexusMainWindow {
public:
    NexusMainWindow();
    std::string getWindowTitle() const { return m_windowTitle; }
    bool isInitialized() const;
private:
    ActivityBar m_activityBar;
    SidebarPanel m_sidebar;
    EditorViewport m_editorViewport;
    TerminalPanel m_terminalPanel;
    std::string m_windowTitle;
};

} // namespace nexus::ui

#endif // NEXUS_UI_MAIN_WINDOW_HPP
