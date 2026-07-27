#ifndef NEXUS_MARKETPLACE_SEARCH_ENGINE_HPP
#define NEXUS_MARKETPLACE_SEARCH_ENGINE_HPP

#include "nexus/marketplace/marketplace_manager.hpp"
#include <string>
#include <vector>

namespace nexus::marketplace {

struct SearchFilter {
    std::string     query;
    ExtensionType   type{ExtensionType::plugin};
    bool            filterByType{false};
    PricingModel    pricingModel{PricingModel::free};
    bool            filterByPricing{false};
    PublisherTier   minTier{PublisherTier::community};
    bool            filterByTier{false};
    double          minRating{0.0};
    std::string     tag;
    size_t          maxResults{20};
};

struct SearchResult {
    std::vector<ExtensionRecord> matches;
    size_t totalFound{0};
    double searchTimeMs{0.0};
};

class MarketplaceSearchEngine {
public:
    static MarketplaceSearchEngine& instance();

    SearchResult search(const std::vector<ExtensionRecord>& catalog,
                         const SearchFilter& filter) const;

    std::vector<ExtensionRecord> recommend(
        const std::vector<ExtensionRecord>& catalog,
        const std::vector<std::string>& installedIds,
        size_t limit = 5) const;

    std::vector<ExtensionRecord> featured(
        const std::vector<ExtensionRecord>& catalog,
        size_t limit = 6) const;

private:
    MarketplaceSearchEngine() = default;

    static bool matchesFilter(const ExtensionRecord& ext,
                               const SearchFilter& f);
};

} // namespace nexus::marketplace
#endif // NEXUS_MARKETPLACE_SEARCH_ENGINE_HPP
