#ifndef NEXUS_FILE_SYSTEM_HPP
#define NEXUS_FILE_SYSTEM_HPP

#include <string>
#include <vector>
#include <filesystem>

namespace nexus::core {

namespace fs = std::filesystem;

class FileSystem {
public:
    static std::string readFileToString(const fs::path& filePath);
    static bool writeStringToFile(const fs::path& filePath, const std::string& content);
    static std::vector<fs::path> listDirectory(const fs::path& dirPath, bool recursive = false);
    static bool exists(const fs::path& path);
};

} // namespace nexus::core

#endif // NEXUS_FILE_SYSTEM_HPP
