#include "nexus/ui/main_window.hpp"

namespace nexus::ui {

MainWindow::MainWindow(const std::string& title, int width, int height)
    : m_title(title), m_width(width), m_height(height) {}

void MainWindow::show() {
    m_visible = true;
}

void MainWindow::addPanel(const std::string& panelId, const std::string& title) {
    m_panels.push_back({panelId, title, true});
}

} // namespace nexus::ui
