#ifndef NEXUS_INSTALLER_MANAGER_HPP
#define NEXUS_INSTALLER_MANAGER_HPP

#include "nexus/release/package_manager.hpp"
#include <string>
#include <vector>

namespace nexus::release {

enum class InstallMode { normal, silent, repair, upgrade };
enum class InstallStatus { pending, inProgress, succeeded, failed, rolledBack };

struct InstallRecord {
    std::string recordId;
    std::string artifactId;
    TargetPlatform platform;
    PackageFormat  format;
    InstallMode    mode;
    InstallStatus  status{InstallStatus::pending};
    std::string    installedVersion;
    std::string    installPath;
    unsigned int   durationMs{0};
};

class InstallerManager {
public:
    static InstallerManager& instance();

    InstallRecord install(const Artifact& artifact,
                           InstallMode mode,
                           const std::string& installPath);

    bool completeInstall(const std::string& recordId);
    bool failInstall(const std::string& recordId);
    bool uninstall(const std::string& recordId);

    const InstallRecord* findRecord(const std::string& recordId) const;
    const std::vector<InstallRecord>& allRecords() const;
    size_t succeededCount() const;

private:
    InstallerManager() = default;
    std::vector<InstallRecord> _records;
};

} // namespace nexus::release
#endif // NEXUS_INSTALLER_MANAGER_HPP
