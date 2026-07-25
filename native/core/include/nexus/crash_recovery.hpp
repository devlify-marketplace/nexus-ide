#ifndef NEXUS_CRASH_RECOVERY_HPP
#define NEXUS_CRASH_RECOVERY_HPP

#include <string>
#include <filesystem>

namespace nexus::core {

namespace fs = std::filesystem;

class CrashRecovery {
public:
    static void initialize(const fs::path& autoSaveDir);
    static bool saveSnapshot(const std::string& snapshotName, const std::string& data);
    static std::string loadSnapshot(const std::string& snapshotName);

private:
    static fs::path s_autoSaveDir;
};

} // namespace nexus::core

#endif // NEXUS_CRASH_RECOVERY_HPP
