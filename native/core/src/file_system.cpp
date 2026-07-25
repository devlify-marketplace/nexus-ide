#include "nexus/file_system.hpp"
#include <fstream>
#include <sstream>

namespace nexus::core {

std::string FileSystem::readFileToString(const fs::path& filePath) {
    if (!fs::exists(filePath)) return "";
    std::ifstream file(filePath, std::ios::in | std::ios::binary);
    if (!file.is_open()) return "";
    std::ostringstream ss;
    ss << file.rdbuf();
    return ss.str();
}

bool FileSystem::writeStringToFile(const fs::path& filePath, const std::string& content) {
    if (filePath.has_parent_path()) {
        fs::create_directories(filePath.parent_path());
    }
    std::ofstream file(filePath, std::ios::out | std::ios::binary | std::ios::trunc);
    if (!file.is_open()) return false;
    file << content;
    return true;
}

std::vector<fs::path> FileSystem::listDirectory(const fs::path& dirPath, bool recursive) {
    std::vector<fs::path> result;
    if (!fs::exists(dirPath) || !fs::is_directory(dirPath)) return result;

    if (recursive) {
        for (const auto& entry : fs::recursive_directory_iterator(dirPath)) {
            result.push_back(entry.path());
        }
    } else {
        for (const auto& entry : fs::directory_iterator(dirPath)) {
            result.push_back(entry.path());
        }
    }
    return result;
}

bool FileSystem::exists(const fs::path& path) {
    return fs::exists(path);
}

} // namespace nexus::core
