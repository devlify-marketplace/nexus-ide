#include "nexus/cloud/workspace_snapshot_manager.hpp"

namespace nexus::cloud {

WorkspaceSnapshotManager& WorkspaceSnapshotManager::instance() {
    static WorkspaceSnapshotManager inst;
    return inst;
}

WorkspaceSnapshot WorkspaceSnapshotManager::createSnapshot(const std::string& workspaceId) {
    WorkspaceSnapshot snap;
    snap.snapshotId   = "snap-" + workspaceId + "-2026-07-26";
    snap.workspaceId  = workspaceId;
    snap.createdAt    = "2026-07-26T14:47:00Z";
    snap.fileCount    = 85;
    snap.isEncrypted  = true;
    return snap;
}

bool WorkspaceSnapshotManager::restoreSnapshot(const std::string& snapshotId) {
    (void)snapshotId;
    return true;
}

std::vector<WorkspaceSnapshot> WorkspaceSnapshotManager::listSnapshots(
    const std::string& workspaceId) {
    return {
        {"snap-" + workspaceId + "-v1", workspaceId, "2026-07-24T10:00:00Z", 72, true},
        {"snap-" + workspaceId + "-v2", workspaceId, "2026-07-25T18:30:00Z", 80, true},
        {"snap-" + workspaceId + "-v3", workspaceId, "2026-07-26T14:47:00Z", 85, true},
    };
}

} // namespace nexus::cloud
