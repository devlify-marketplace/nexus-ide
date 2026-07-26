#ifndef NEXUS_WORKSPACE_SYNC_MANAGER_HPP
#define NEXUS_WORKSPACE_SYNC_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct SyncConflict {
    std::string filePath;
    std::string localVersion;
    std::string remoteVersion;
    std::string resolution; // "LOCAL_WINS", "REMOTE_WINS", "MANUAL"
};

struct SyncResult {
    size_t filesUploaded{0};
    size_t filesDownloaded{0};
    std::vector<SyncConflict> conflicts;
    bool encryptionUsed{true};
    bool success{false};
};

class WorkspaceSyncManager {
public:
    static WorkspaceSyncManager& instance();

    SyncResult syncWorkspace(const std::string& workspacePath,
                              bool encryptBeforeUpload = true);
    bool restoreFromBackup(const std::string& backupId);

private:
    WorkspaceSyncManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_WORKSPACE_SYNC_MANAGER_HPP
