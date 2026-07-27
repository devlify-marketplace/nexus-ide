#include "nexus/marketplace/marketplace_search_engine.hpp"
#include <algorithm>

namespace nexus::marketplace {

MarketplaceSearchEngine& MarketplaceSearchEngine::instance() {
    static MarketplaceSearchEngine inst;
    return inst;
}

bool MarketplaceSearchEngine::matchesFilter(const ExtensionRecord& ext,
                                             const SearchFilter& f) {
    // Full-text match on name + description + tags
    if (!f.query.empty()) {
        const bool inName = ext.name.find(f.query) != std::string::npos;
        const bool inDesc = ext.description.find(f.query) != std::string::npos;
        const bool inTags = std::any_of(ext.tags.begin(), ext.tags.end(),
            [&](const std::string& t) { return t.find(f.query) != std::string::npos; });
        if (!inName && !inDesc && !inTags) return false;
    }
    if (f.filterByType    && ext.type          != f.type)          return false;
    if (f.filterByPricing && ext.pricingModel  != f.pricingModel)  return false;
    if (f.filterByTier    && ext.publisherTier  < f.minTier)       return false;
    if (ext.rating < f.minRating)                                   return false;
    if (!f.tag.empty()) {
        const bool hasTag = std::any_of(ext.tags.begin(), ext.tags.end(),
            [&](const std::string& t) { return t == f.tag; });
        if (!hasTag) return false;
    }
    return true;
}

SearchResult MarketplaceSearchEngine::search(
    const std::vector<ExtensionRecord>& catalog,
    const SearchFilter& filter) const {

    SearchResult result;
    for (const auto& ext : catalog) {
        if (matchesFilter(ext, filter)) {
            result.matches.push_back(ext);
        }
    }

    // Sort by rating (desc) then downloads (desc)
    std::sort(result.matches.begin(), result.matches.end(),
        [](const ExtensionRecord& a, const ExtensionRecord& b) {
            if (a.rating != b.rating) return a.rating > b.rating;
            return a.downloads > b.downloads;
        });

    result.totalFound   = result.matches.size();
    result.searchTimeMs = 0.4; // simulated

    if (result.matches.size() > filter.maxResults)
        result.matches.resize(filter.maxResults);

    return result;
}

std::vector<ExtensionRecord> MarketplaceSearchEngine::recommend(
    const std::vector<ExtensionRecord>& catalog,
    const std::vector<std::string>& installedIds,
    size_t limit) const {

    // Recommend highest-rated extensions not already installed
    std::vector<ExtensionRecord> candidates;
    for (const auto& ext : catalog) {
        const bool alreadyInstalled = std::any_of(
            installedIds.begin(), installedIds.end(),
            [&](const std::string& id) { return id == ext.extensionId; });
        if (!alreadyInstalled && ext.compatible)
            candidates.push_back(ext);
    }

    std::sort(candidates.begin(), candidates.end(),
        [](const ExtensionRecord& a, const ExtensionRecord& b) {
            return a.rating > b.rating;
        });

    if (candidates.size() > limit) candidates.resize(limit);
    return candidates;
}

std::vector<ExtensionRecord> MarketplaceSearchEngine::featured(
    const std::vector<ExtensionRecord>& catalog,
    size_t limit) const {

    // Featured = verified/enterprise publishers with rating >= 4.0
    std::vector<ExtensionRecord> f;
    for (const auto& ext : catalog) {
        if ((ext.publisherTier == PublisherTier::verified ||
             ext.publisherTier == PublisherTier::enterprise ||
             ext.publisherTier == PublisherTier::official) &&
            ext.rating >= 4.0) {
            f.push_back(ext);
        }
    }
    std::sort(f.begin(), f.end(),
        [](const ExtensionRecord& a, const ExtensionRecord& b) {
            return a.downloads > b.downloads;
        });
    if (f.size() > limit) f.resize(limit);
    return f;
}

} // namespace nexus::marketplace
