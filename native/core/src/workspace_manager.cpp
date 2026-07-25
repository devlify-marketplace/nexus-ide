#include "nexus/workspace_manager.hpp"
#include "nexus/file_system.hpp"

namespace nexus::core {

WorkspaceManager::WorkspaceManager(fs::path rootPath)
    : m_rootPath(std::move(rootPath)) {}

std::vector<fs::path> WorkspaceManager::scanFiles() {
    return FileSystem::listDirectory(m_rootPath, true);
}

} // namespace nexus::core
