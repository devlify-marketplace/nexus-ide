#ifndef NEXUS_PLUGIN_LOADER_HPP
#define NEXUS_PLUGIN_LOADER_HPP

#include <string>
#include <filesystem>
#include <memory>

namespace nexus::core {

namespace fs = std::filesystem;

class PluginLoader {
public:
    static bool loadPluginLibrary(const fs::path& libraryPath);
};

} // namespace nexus::core

#endif // NEXUS_PLUGIN_LOADER_HPP
