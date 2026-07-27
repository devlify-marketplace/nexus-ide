#ifndef NEXUS_AUTO_UPDATE_MANAGER_HPP
#define NEXUS_AUTO_UPDATE_MANAGER_HPP

#include "nexus/release/package_manager.hpp"
#include <string>
#include <vector>
#include <optional>

namespace nexus::release {

enum class UpdateType   { full, delta };
enum class UpdateStatus { idle, checking, available, downloading,
                          applying, succeeded, failed, rolledBack };

struct UpdateRecord {
    std::string   updateId;
    std::string   fromVersion;
    std::string   toVersion;
    UpdateType    type;
    ReleaseChannel channel;
    UpdateStatus  status{UpdateStatus::idle};
    size_t        downloadedBytes{0};
    size_t        totalBytes{0};
    unsigned int  durationMs{0};
    bool          rollbackAvailable{false};
};

struct RollbackRecord {
    std::string rollbackId;
    std::string updateId;
    std::string restoredVersion;
    bool        succeeded{false};
    unsigned int durationMs{0};
};

class AutoUpdateManager {
public:
    static AutoUpdateManager& instance();

    UpdateRecord checkForUpdate(const std::string& currentVersion,
                                 const std::string& availableVersion,
                                 ReleaseChannel channel);

    bool startDownload(const std::string& updateId,
                        size_t totalBytes,
                        UpdateType type = UpdateType::full);

    bool applyUpdate(const std::string& updateId);
    bool failUpdate(const std::string& updateId);

    RollbackRecord rollback(const std::string& updateId);

    const UpdateRecord* findUpdate(const std::string& updateId) const;
    const std::vector<UpdateRecord>& allUpdates() const;
    const std::vector<RollbackRecord>& allRollbacks() const;

private:
    AutoUpdateManager() = default;
    std::vector<UpdateRecord>  _updates;
    std::vector<RollbackRecord> _rollbacks;
};

} // namespace nexus::release
#endif // NEXUS_AUTO_UPDATE_MANAGER_HPP
