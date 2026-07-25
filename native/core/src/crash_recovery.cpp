#include "nexus/crash_recovery.hpp"
#include "nexus/file_system.hpp"

namespace nexus::core {

fs::path CrashRecovery::s_autoSaveDir = fs::current_path() / ".nexus_autosave";

void CrashRecovery::initialize(const fs::path& autoSaveDir) {
    s_autoSaveDir = autoSaveDir;
    if (!fs::exists(s_autoSaveDir)) {
        fs::create_directories(s_autoSaveDir);
    }
}

bool CrashRecovery::saveSnapshot(const std::string& snapshotName, const std::string& data) {
    fs::path target = s_autoSaveDir / (snapshotName + ".snap");
    return FileSystem::writeStringToFile(target, data);
}

std::string CrashRecovery::loadSnapshot(const std::string& snapshotName) {
    fs::path target = s_autoSaveDir / (snapshotName + ".snap");
    return FileSystem::readFileToString(target);
}

} // namespace nexus::core
