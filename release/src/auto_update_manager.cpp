#include "nexus/release/auto_update_manager.hpp"
#include <algorithm>

namespace nexus::release {

AutoUpdateManager& AutoUpdateManager::instance() {
    static AutoUpdateManager inst;
    return inst;
}

UpdateRecord AutoUpdateManager::checkForUpdate(
    const std::string& currentVersion,
    const std::string& availableVersion,
    ReleaseChannel channel) {

    UpdateRecord u;
    u.updateId       = "upd-" + std::to_string(_updates.size() + 1);
    u.fromVersion    = currentVersion;
    u.toVersion      = availableVersion;
    u.type           = UpdateType::full;
    u.channel        = channel;
    u.status         = (currentVersion != availableVersion)
                       ? UpdateStatus::available
                       : UpdateStatus::idle;
    u.rollbackAvailable = false;
    _updates.push_back(u);
    return _updates.back();
}

bool AutoUpdateManager::startDownload(const std::string& updateId,
                                       size_t totalBytes,
                                       UpdateType type) {
    for (auto& u : _updates) {
        if (u.updateId == updateId && u.status == UpdateStatus::available) {
            u.status         = UpdateStatus::downloading;
            u.totalBytes     = totalBytes;
            u.downloadedBytes = totalBytes; // instant in test
            u.type           = type;
            return true;
        }
    }
    return false;
}

bool AutoUpdateManager::applyUpdate(const std::string& updateId) {
    for (auto& u : _updates) {
        if (u.updateId == updateId && u.status == UpdateStatus::downloading) {
            u.status            = UpdateStatus::succeeded;
            u.durationMs        = 420;
            u.rollbackAvailable = true;
            return true;
        }
    }
    return false;
}

bool AutoUpdateManager::failUpdate(const std::string& updateId) {
    for (auto& u : _updates) {
        if (u.updateId == updateId) { u.status = UpdateStatus::failed; return true; }
    }
    return false;
}

RollbackRecord AutoUpdateManager::rollback(const std::string& updateId) {
    RollbackRecord rb;
    rb.rollbackId = "rb-" + std::to_string(_rollbacks.size() + 1);
    rb.updateId   = updateId;

    for (auto& u : _updates) {
        if (u.updateId == updateId && u.rollbackAvailable) {
            rb.restoredVersion = u.fromVersion;
            rb.succeeded       = true;
            rb.durationMs      = 180;
            u.status           = UpdateStatus::rolledBack;
            break;
        }
    }
    _rollbacks.push_back(rb);
    return _rollbacks.back();
}

const UpdateRecord* AutoUpdateManager::findUpdate(const std::string& id) const {
    for (const auto& u : _updates) if (u.updateId == id) return &u;
    return nullptr;
}

const std::vector<UpdateRecord>&  AutoUpdateManager::allUpdates()   const { return _updates; }
const std::vector<RollbackRecord>& AutoUpdateManager::allRollbacks() const { return _rollbacks; }

} // namespace nexus::release
