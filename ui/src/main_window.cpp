#include "nexus/ui/main_window.hpp"

namespace nexus::ui {

ThemeEngine& ThemeEngine::instance() {
    static ThemeEngine inst;
    return inst;
}

std::string ThemeEngine::getStyleSheet() const {
    return R"(
        QMainWindow { background-color: #0f172a; color: #f8fafc; }
        QDockWidget { background-color: #1e293b; color: #e2e8f0; border: 1px solid #334155; }
        QTextEdit { background-color: #020617; color: #38bdf8; font-family: 'JetBrains Mono', monospace; }
    )";
}

void ThemeEngine::applyTheme(const std::string& themeName) {
    m_activeTheme = themeName;
}

void MainWindow::initializeBootstrap() {
    m_initialized = true;
}

} // namespace nexus::ui
