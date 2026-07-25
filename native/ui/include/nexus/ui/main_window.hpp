#ifndef NEXUS_MAIN_WINDOW_HPP
#define NEXUS_MAIN_WINDOW_HPP

#include <string>
#include <vector>

namespace nexus::ui {

struct PanelLayoutInfo {
    std::string panelId;
    std::string title;
    bool visible;
};

class MainWindow {
public:
    MainWindow(const std::string& title, int width, int height);

    void show();
    [[nodiscard]] bool isVisible() const { return m_visible; }
    [[nodiscard]] const std::string& getTitle() const { return m_title; }

    void addPanel(const std::string& panelId, const std::string& title);
    std::vector<PanelLayoutInfo> getPanels() const { return m_panels; }

private:
    std::string m_title;
    int m_width;
    int m_height;
    bool m_visible{false};
    std::vector<PanelLayoutInfo> m_panels;
};

} // namespace nexus::ui

#endif // NEXUS_MAIN_WINDOW_HPP
