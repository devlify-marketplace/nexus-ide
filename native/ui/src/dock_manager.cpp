#include "nexus/ui/dock_manager.hpp"

namespace nexus::ui {

void DockManager::dockWidget(const std::string& widgetId, DockPosition position) {
    m_dockedItems.push_back({widgetId, position, false});
}

} // namespace nexus::ui
