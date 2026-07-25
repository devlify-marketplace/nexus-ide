#include "nexus/extensions/extension_platform.hpp"

namespace nexus::extensions {

ExtensionRuntime& ExtensionRuntime::instance() {
    static ExtensionRuntime inst;
    return inst;
}

bool ExtensionRuntime::loadExtension(const std::string& extPath) {
    (void)extPath;
    m_loadedExtensions["nexus.cpp-pack"] = ExtensionManifest{
        "nexus.cpp-pack", "C++ Language Pack", "1.0.0", "Nexus Team", true
    };
    return true;
}

void ExtensionRuntime::unloadExtension(const std::string& extId) {
    m_loadedExtensions.erase(extId);
}

PermissionManager& PermissionManager::instance() {
    static PermissionManager inst;
    return inst;
}

bool PermissionManager::requestPermission(const std::string& extId, const std::string& permission) {
    (void)extId; (void)permission;
    return true;
}

MarketplaceClient& MarketplaceClient::instance() {
    static MarketplaceClient inst;
    return inst;
}

std::vector<ExtensionManifest> MarketplaceClient::searchMarketplace(const std::string& query) {
    (void)query;
    return {
        ExtensionManifest{"nexus.cpp-pack", "C++ Language Pack", "1.0.0", "Nexus Team", true}
    };
}

bool MarketplaceClient::installExtension(const std::string& extId) {
    return ExtensionRuntime::instance().loadExtension(extId);
}

} // namespace nexus::extensions
