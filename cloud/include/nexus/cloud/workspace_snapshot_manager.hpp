#ifndef NEXUS_WORKSPACE_SNAPSHOT_MANAGER_HPP
#define NEXUS_WORKSPACE_SNAPSHOT_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

struct WorkspaceSnapshot {
    std::string snapshotId;
    std::string workspaceId;
    std::string createdAt;
    size_t fileCount{0};
    bool isEncrypted{true};
};

class WorkspaceSnapshotManager {
public:
    static WorkspaceSnapshotManager& instance();

    WorkspaceSnapshot createSnapshot(const std::string& workspaceId);
    bool restoreSnapshot(const std::string& snapshotId);
    std::vector<WorkspaceSnapshot> listSnapshots(const std::string& workspaceId);

private:
    WorkspaceSnapshotManager() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_WORKSPACE_SNAPSHOT_MANAGER_HPP
