#include "nexus/cloud/workspace_manager.hpp"

namespace nexus::cloud {

WorkspaceManager& WorkspaceManager::instance() {
    static WorkspaceManager inst;
    return inst;
}

CloudWorkspace WorkspaceManager::createWorkspace(const std::string& name,
                                                   WorkspaceLocation location,
                                                   const std::string& templateName) {
    CloudWorkspace ws;
    ws.workspaceId    = "ws-" + name + "-001";
    ws.name           = name;
    ws.ownerAccountId = "acc-owner";
    ws.location       = location;
    ws.isEncrypted    = true;
    ws.templateName   = templateName;
    ws.totalFilesCount = templateName.empty() ? 0 : 12;
    return ws;
}

CloudWorkspace WorkspaceManager::cloneWorkspace(const std::string& sourceWorkspaceId,
                                                  const std::string& newName) {
    CloudWorkspace ws;
    ws.workspaceId     = "ws-" + newName + "-clone";
    ws.name            = newName;
    ws.ownerAccountId  = "acc-owner";
    ws.location        = WorkspaceLocation::HYBRID;
    ws.isEncrypted     = true;
    ws.templateName    = sourceWorkspaceId; // cloned from source
    ws.totalFilesCount = 42;
    return ws;
}

bool WorkspaceManager::deleteWorkspace(const std::string& workspaceId) {
    (void)workspaceId;
    return true;
}

std::vector<CloudWorkspace> WorkspaceManager::listWorkspaces(const std::string& accountId) {
    (void)accountId;
    return {
        {"ws-nexus-local-001",  "nexus-local",  "acc-owner", WorkspaceLocation::LOCAL,  true, "cpp-qt",        120},
        {"ws-nexus-remote-001", "nexus-remote", "acc-owner", WorkspaceLocation::REMOTE, true, "python-fastapi", 85},
        {"ws-nexus-hybrid-001", "nexus-hybrid", "acc-owner", WorkspaceLocation::HYBRID, true, "",               60},
    };
}

} // namespace nexus::cloud
