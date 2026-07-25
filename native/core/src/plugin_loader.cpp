#include "nexus/plugin_loader.hpp"
#include <iostream>

#if defined(_WIN32)
#include <windows.h>
#else
#include <dlfcn.h>
#endif

namespace nexus::core {

bool PluginLoader::loadPluginLibrary(const fs::path& libraryPath) {
    if (!fs::exists(libraryPath)) return false;

#if defined(_WIN32)
    HMODULE handle = LoadLibraryA(libraryPath.string().c_str());
    return handle != nullptr;
#else
    void* handle = dlopen(libraryPath.string().c_str(), RTLD_NOW);
    return handle != nullptr;
#endif
}

} // namespace nexus::core
