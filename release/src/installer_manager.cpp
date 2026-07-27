#include "nexus/release/installer_manager.hpp"
#include <algorithm>

namespace nexus::release {

InstallerManager& InstallerManager::instance() {
    static InstallerManager inst;
    return inst;
}

InstallRecord InstallerManager::install(const Artifact& artifact,
                                         InstallMode mode,
                                         const std::string& installPath) {
    InstallRecord r;
    r.recordId         = "inst-" + std::to_string(_records.size() + 1);
    r.artifactId       = artifact.artifactId;
    r.platform         = artifact.platform;
    r.format           = artifact.format;
    r.mode             = mode;
    r.status           = InstallStatus::inProgress;
    r.installedVersion = artifact.version;
    r.installPath      = installPath;
    r.durationMs       = 0;
    _records.push_back(r);
    return _records.back();
}

bool InstallerManager::completeInstall(const std::string& recordId) {
    for (auto& r : _records) {
        if (r.recordId == recordId) {
            r.status     = InstallStatus::succeeded;
            r.durationMs = 1800; // simulated install time
            return true;
        }
    }
    return false;
}

bool InstallerManager::failInstall(const std::string& recordId) {
    for (auto& r : _records) {
        if (r.recordId == recordId) { r.status = InstallStatus::failed; return true; }
    }
    return false;
}

bool InstallerManager::uninstall(const std::string& recordId) {
    for (auto& r : _records) {
        if (r.recordId == recordId && r.status == InstallStatus::succeeded) {
            r.status = InstallStatus::rolledBack;
            return true;
        }
    }
    return false;
}

const InstallRecord* InstallerManager::findRecord(const std::string& id) const {
    for (const auto& r : _records) if (r.recordId == id) return &r;
    return nullptr;
}

const std::vector<InstallRecord>& InstallerManager::allRecords() const {
    return _records;
}

size_t InstallerManager::succeededCount() const {
    return static_cast<size_t>(std::count_if(
        _records.begin(), _records.end(),
        [](const InstallRecord& r) { return r.status == InstallStatus::succeeded; }));
}

} // namespace nexus::release
