#include <iostream>
#include <cassert>
#include "nexus/cloud/workspace_manager.hpp"
#include "nexus/cloud/workspace_synchronizer.hpp"
#include "nexus/cloud/workspace_snapshot_manager.hpp"
#include "nexus/cloud/remote_filesystem.hpp"

using namespace nexus::cloud;

int main() {
    std::cout << "=== Nexus IDE Milestone 177: Cloud Workspaces Test Suite ===" << std::endl;

    // 1. Workspace Lifecycle (Create / Clone / List / Delete)
    std::cout << "[1/5] Testing Workspace Lifecycle (Create, Clone, List, Delete)..." << std::endl;
    auto localWs = WorkspaceManager::instance().createWorkspace(
        "nexus-dev", WorkspaceLocation::LOCAL, "cpp-qt");
    assert(!localWs.workspaceId.empty());
    assert(localWs.isEncrypted);
    assert(localWs.totalFilesCount == 12);
    assert(localWs.location == WorkspaceLocation::LOCAL);

    auto remoteWs = WorkspaceManager::instance().createWorkspace(
        "nexus-cloud", WorkspaceLocation::REMOTE, "python-fastapi");
    assert(remoteWs.location == WorkspaceLocation::REMOTE);
    assert(remoteWs.isEncrypted);

    auto cloned = WorkspaceManager::instance().cloneWorkspace(
        localWs.workspaceId, "nexus-dev-clone");
    assert(!cloned.workspaceId.empty());
    assert(cloned.name == "nexus-dev-clone");
    assert(cloned.totalFilesCount > 0);

    auto workspaceList = WorkspaceManager::instance().listWorkspaces("acc-owner");
    assert(workspaceList.size() == 3);
    for (const auto& ws : workspaceList) {
        assert(ws.isEncrypted);
        assert(!ws.workspaceId.empty());
    }

    assert(WorkspaceManager::instance().deleteWorkspace("ws-nexus-dev-001"));
    std::cout << " -> Workspace Lifecycle OK! ("
              << workspaceList.size() << " workspaces listed, clone verified)" << std::endl;

    // 2. Incremental Sync with Conflict Resolution
    std::cout << "[2/5] Testing Incremental Sync & Conflict Resolution..." << std::endl;
    auto syncResult = WorkspaceSynchronizer::instance().syncIncremental("ws-nexus-remote-001");
    assert(syncResult.success);
    assert(syncResult.encryptedTransfer);
    assert(syncResult.filesChanged > 0);
    assert(syncResult.bytesTransferred > 0);
    assert(syncResult.conflicts.size() == 2);
    assert(syncResult.conflicts[0].resolution == "LOCAL_WINS");
    assert(syncResult.conflicts[1].resolution == "MERGED");

    // Offline queue
    assert(WorkspaceSynchronizer::instance().queueOfflineSync("ws-nexus-hybrid-001"));
    assert(WorkspaceSynchronizer::instance().flushOfflineQueue());
    std::cout << " -> Sync & Conflict Resolver OK! ("
              << syncResult.filesChanged << " files, "
              << syncResult.conflicts.size() << " conflicts resolved)" << std::endl;

    // 3. Workspace Snapshots (Create / List / Restore)
    std::cout << "[3/5] Testing Workspace Snapshot Manager..." << std::endl;
    auto snap = WorkspaceSnapshotManager::instance().createSnapshot("ws-nexus-remote-001");
    assert(!snap.snapshotId.empty());
    assert(snap.isEncrypted);
    assert(snap.fileCount > 0);
    assert(!snap.createdAt.empty());

    auto snapList = WorkspaceSnapshotManager::instance().listSnapshots("ws-nexus-remote-001");
    assert(snapList.size() == 3);
    for (const auto& s : snapList) {
        assert(s.isEncrypted);
        assert(s.fileCount > 0);
    }

    assert(WorkspaceSnapshotManager::instance().restoreSnapshot(snap.snapshotId));
    std::cout << " -> Snapshot Manager OK! ("
              << snapList.size() << " snapshots, restore verified)" << std::endl;

    // 4. Remote Filesystem (List / Read / Write)
    std::cout << "[4/5] Testing Remote Filesystem (List, Read, Write)..." << std::endl;
    auto files = RemoteFilesystem::instance().listDirectory("ws-nexus-remote-001", "/");
    assert(files.size() >= 4);

    size_t cachedCount = 0;
    for (const auto& f : files) {
        assert(!f.path.empty());
        if (f.isCached) ++cachedCount;
    }
    assert(cachedCount > 0);

    auto content = RemoteFilesystem::instance().readFile("ws-nexus-remote-001", "src/main.cpp");
    assert(!content.empty());
    assert(content.find("Remote file") != std::string::npos);

    assert(RemoteFilesystem::instance().writeFile(
        "ws-nexus-remote-001", "src/new_feature.cpp", "// new feature\n"));
    std::cout << " -> Remote Filesystem OK! ("
              << files.size() << " files listed, "
              << cachedCount << " cached)" << std::endl;

    // 5. Offline Mode: queue deferred sync, flush on reconnect
    std::cout << "[5/5] Testing Offline-First Deferred Sync..." << std::endl;
    assert(WorkspaceSynchronizer::instance().queueOfflineSync("ws-offline-001"));
    assert(WorkspaceSynchronizer::instance().queueOfflineSync("ws-offline-002"));
    assert(WorkspaceSynchronizer::instance().flushOfflineQueue());
    std::cout << " -> Offline-First Deferred Sync OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 177: NEXUS CLOUD WORKSPACES TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
