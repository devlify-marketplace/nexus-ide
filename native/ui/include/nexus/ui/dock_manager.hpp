#ifndef NEXUS_DOCK_MANAGER_HPP
#define NEXUS_DOCK_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ui {

enum class DockPosition {
    LEFT,
    RIGHT,
    BOTTOM,
    CENTER
};

struct DockItem {
    std::string id;
    DockPosition position;
    bool isFloating;
};

class DockManager {
public:
    DockManager() = default;

    void dockWidget(const std::string& widgetId, DockPosition position);
    [[nodiscard]] std::size_t getDockedCount() const { return m_dockedItems.size(); }

private:
    std::vector<DockItem> m_dockedItems;
};

} // namespace nexus::ui

#endif // NEXUS_DOCK_MANAGER_HPP
