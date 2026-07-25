#ifndef NEXUS_UI_DESKTOP_PLATFORM_HPP
#define NEXUS_UI_DESKTOP_PLATFORM_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::ui {

struct PanelLayoutInfo {
    std::string panelId;
    std::string title;
    bool visible;
};

class ThemeEngine {
public:
    static ThemeEngine& instance();
    std::string getStyleSheet() const;
    std::string getDarkGlassmorphismStyleSheet() const { return getStyleSheet(); }
    void applyTheme(const std::string& themeName);
private:
    ThemeEngine() = default;
    std::string m_activeTheme{"DarkGlassmorphism"};
};

class ActivityBar {
public:
    void setActiveIcon(const std::string& iconId) { m_activeIcon = iconId; }
    [[nodiscard]] std::string getActiveIcon() const { return m_activeIcon; }
private:
    std::string m_activeIcon{"Explorer"};
};

class StatusBar {
public:
    void updateGitBranch(const std::string& branch) { m_branch = branch; }
    void updateDiagnostics(const std::string& diag) { m_diag = diag; }
    [[nodiscard]] std::string getGitBranch() const { return m_branch; }
private:
    std::string m_branch{"main"};
    std::string m_diag{"RAM: 32MB | CPU: 0.5%"};
};

class CommandPalette {
public:
    void executeQuickOpen(const std::string& query) { m_lastQuery = query; }
    [[nodiscard]] std::string getLastQuery() const { return m_lastQuery; }
private:
    std::string m_lastQuery;
};

class NotificationCenter {
public:
    void postNotification(const std::string& msg) { m_logs.push_back(msg); }
    [[nodiscard]] std::size_t count() const { return m_logs.size(); }
private:
    std::vector<std::string> m_logs;
};

class MainWindow {
public:
    MainWindow(const std::string& title, int width, int height);
    void initializeBootstrap();
    void show();
    void addPanel(const std::string& panelId, const std::string& title);
    [[nodiscard]] bool isVisible() const { return m_visible; }
    [[nodiscard]] const std::string& getTitle() const { return m_title; }
    [[nodiscard]] bool isInitialized() const { return m_initialized; }
    [[nodiscard]] std::vector<PanelLayoutInfo> getPanels() const { return m_panels; }
private:
    std::string m_title;
    int m_width;
    int m_height;
    bool m_initialized{false};
    bool m_visible{false};
    std::vector<PanelLayoutInfo> m_panels;
};

} // namespace nexus::ui

#endif // NEXUS_UI_DESKTOP_PLATFORM_HPP
