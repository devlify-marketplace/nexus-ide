#ifndef NEXUS_WORKSPACE_SYNCHRONIZER_HPP
#define NEXUS_WORKSPACE_SYNCHRONIZER_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

struct SyncConflict {
    std::string filePath;
    std::string resolution; // "LOCAL_WINS", "REMOTE_WINS", "MERGED"
};

struct WorkspaceSyncResult {
    std::string workspaceId;
    size_t filesChanged{0};
    size_t bytesTransferred{0};
    std::vector<SyncConflict> conflicts;
    bool encryptedTransfer{true};
    bool success{false};
};

class WorkspaceSynchronizer {
public:
    static WorkspaceSynchronizer& instance();

    WorkspaceSyncResult syncIncremental(const std::string& workspaceId);
    bool queueOfflineSync(const std::string& workspaceId);
    bool flushOfflineQueue();

private:
    WorkspaceSynchronizer() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_WORKSPACE_SYNCHRONIZER_HPP
