#ifndef NEXUS_MARKETPLACE_MANAGER_HPP
#define NEXUS_MARKETPLACE_MANAGER_HPP

#include <string>
#include <vector>
#include <unordered_map>
#include <optional>

namespace nexus::marketplace {

enum class ExtensionType {
    plugin, theme, languagePack, aiAgent, template_, snippet,
    debugAdapter, linter, formatter, buildTool,
};

enum class ExtensionStatus  { active, disabled, pendingInstall, failed, removed };
enum class PublisherTier    { community, verified, enterprise, official };
enum class PricingModel     { free, paid, subscription };

struct ExtensionDependency {
    std::string extensionId;
    std::string minVersion;
};

struct ExtensionRecord {
    std::string     extensionId;
    std::string     name;
    std::string     publisherId;
    PublisherTier   publisherTier{PublisherTier::community};
    ExtensionType   type;
    PricingModel    pricingModel{PricingModel::free};
    std::string     version;
    std::string     description;
    std::vector<std::string> tags;
    std::vector<ExtensionDependency> dependencies;
    double          rating{0.0};      // 0.0–5.0
    long long       downloads{0};
    double          priceUsd{0.0};
    bool            sandbox{true};
    std::string     sha256;
    ExtensionStatus status{ExtensionStatus::pendingInstall};
    bool            compatible{true};
};

// ── MarketplaceManager ───────────────────────────────────────────────────────

class MarketplaceManager {
public:
    static MarketplaceManager& instance();

    ExtensionRecord publish(const std::string& name,
                             const std::string& publisherId,
                             PublisherTier tier,
                             ExtensionType type,
                             PricingModel pricing,
                             const std::string& version,
                             const std::string& description,
                             const std::vector<std::string>& tags,
                             double priceUsd = 0.0);

    bool installExtension(const std::string& extensionId);
    bool removeExtension(const std::string& extensionId);
    bool enableExtension(const std::string& extensionId);
    bool disableExtension(const std::string& extensionId);
    bool updateExtension(const std::string& extensionId,
                          const std::string& newVersion);
    bool rollbackExtension(const std::string& extensionId,
                            const std::string& targetVersion);

    const ExtensionRecord* findExtension(const std::string& id) const;
    std::vector<ExtensionRecord> byType(ExtensionType type) const;
    std::vector<ExtensionRecord> byPublisher(const std::string& publisherId) const;
    std::vector<ExtensionRecord> topRated(size_t limit = 10) const;
    std::vector<ExtensionRecord> trending(size_t limit = 10) const;
    const std::vector<ExtensionRecord>& catalog() const;

    size_t installedCount() const;

private:
    MarketplaceManager() = default;
    std::vector<ExtensionRecord>               _catalog;
    std::unordered_map<std::string, std::string> _previousVersions; // id → prev version
};

} // namespace nexus::marketplace
#endif // NEXUS_MARKETPLACE_MANAGER_HPP
