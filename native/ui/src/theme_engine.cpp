#include "nexus/ui/theme_engine.hpp"

namespace nexus::ui {

ThemeEngine& ThemeEngine::instance() {
    static ThemeEngine inst;
    return inst;
}

std::string ThemeEngine::getDarkGlassmorphismStyleSheet() const {
    return R"(
        QMainWindow {
            background-color: #0f172a;
            color: #f8fafc;
        }
        QDockWidget {
            background-color: #1e293b;
            color: #e2e8f0;
            border: 1px solid #334155;
            border-radius: 8px;
        }
        QTextEdit, QPlainTextEdit {
            background-color: #020617;
            color: #38bdf8;
            font-family: 'JetBrains Mono', 'Fira Code', monospace;
            font-size: 14px;
            border: 1px solid #1e293b;
        }
        QPushButton {
            background-color: #2563eb;
            color: #ffffff;
            border-radius: 4px;
            padding: 6px 12px;
        }
        QPushButton:hover {
            background-color: #3b82f6;
        }
    )";
}

void ThemeEngine::applyTheme(const std::string& themeName) {
    m_currentTheme = themeName;
}

} // namespace nexus::ui
