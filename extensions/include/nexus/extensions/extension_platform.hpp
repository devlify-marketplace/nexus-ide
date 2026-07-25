#ifndef NEXUS_EXTENSION_PLATFORM_HPP
#define NEXUS_EXTENSION_PLATFORM_HPP

#include <string>
#include <vector>
#include <unordered_map>

namespace nexus::extensions {

struct ExtensionManifest {
    std::string id;
    std::string name;
    std::string version;
    std::string publisher;
    bool verified;
};

class ExtensionRuntime {
public:
    static ExtensionRuntime& instance();
    bool loadExtension(const std::string& extPath);
    void unloadExtension(const std::string& extId);
    [[nodiscard]] std::size_t getLoadedCount() const { return m_loadedExtensions.size(); }
private:
    ExtensionRuntime() = default;
    std::unordered_map<std::string, ExtensionManifest> m_loadedExtensions;
};

class PermissionManager {
public:
    static PermissionManager& instance();
    bool requestPermission(const std::string& extId, const std::string& permission);
};

class MarketplaceClient {
public:
    static MarketplaceClient& instance();
    std::vector<ExtensionManifest> searchMarketplace(const std::string& query);
    bool installExtension(const std::string& extId);
};

} // namespace nexus::extensions

#endif // NEXUS_EXTENSION_PLATFORM_HPP
