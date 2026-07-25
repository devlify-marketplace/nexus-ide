#ifndef NEXUS_WORKSPACE_MANAGER_HPP
#define NEXUS_WORKSPACE_MANAGER_HPP

#include <string>
#include <vector>
#include <filesystem>

namespace nexus::core {

namespace fs = std::filesystem;

class WorkspaceManager {
public:
    explicit WorkspaceManager(fs::path rootPath);

    [[nodiscard]] const fs::path& getRootPath() const { return m_rootPath; }
    std::vector<fs::path> scanFiles();

private:
    fs::path m_rootPath;
};

} // namespace nexus::core

#endif // NEXUS_WORKSPACE_MANAGER_HPP
