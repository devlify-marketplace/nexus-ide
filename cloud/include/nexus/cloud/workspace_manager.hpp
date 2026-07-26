#ifndef NEXUS_WORKSPACE_MANAGER_HPP
#define NEXUS_WORKSPACE_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

enum class WorkspaceLocation { LOCAL, REMOTE, HYBRID };

struct CloudWorkspace {
    std::string workspaceId;
    std::string name;
    std::string ownerAccountId;
    WorkspaceLocation location{WorkspaceLocation::LOCAL};
    bool isEncrypted{true};
    std::string templateName; // "cpp-qt", "python-fastapi"
    size_t totalFilesCount{0};
};

class WorkspaceManager {
public:
    static WorkspaceManager& instance();

    CloudWorkspace createWorkspace(const std::string& name,
                                    WorkspaceLocation location,
                                    const std::string& templateName = "");
    CloudWorkspace cloneWorkspace(const std::string& sourceWorkspaceId,
                                   const std::string& newName);
    bool deleteWorkspace(const std::string& workspaceId);
    std::vector<CloudWorkspace> listWorkspaces(const std::string& accountId);

private:
    WorkspaceManager() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_WORKSPACE_MANAGER_HPP
