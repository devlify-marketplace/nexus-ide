#include "nexus/marketplace/marketplace_manager.hpp"
#include <algorithm>

namespace nexus::marketplace {

MarketplaceManager& MarketplaceManager::instance() {
    static MarketplaceManager inst;
    return inst;
}

ExtensionRecord MarketplaceManager::publish(
    const std::string& name,
    const std::string& publisherId,
    PublisherTier tier,
    ExtensionType type,
    PricingModel pricing,
    const std::string& version,
    const std::string& description,
    const std::vector<std::string>& tags,
    double priceUsd) {

    ExtensionRecord r;
    r.extensionId   = "ext-" + std::to_string(
        std::hash<std::string>{}(publisherId + name + version) & 0xFFFFFF);
    r.name          = name;
    r.publisherId   = publisherId;
    r.publisherTier = tier;
    r.type          = type;
    r.pricingModel  = pricing;
    r.version       = version;
    r.description   = description;
    r.tags          = tags;
    r.priceUsd      = priceUsd;
    r.sandbox       = true;
    r.status        = ExtensionStatus::pendingInstall;
    r.compatible    = true;
    r.sha256        = std::to_string(std::hash<std::string>{}(name + version) & 0xFFFFFFFF);
    _catalog.push_back(r);
    return _catalog.back();
}

bool MarketplaceManager::installExtension(const std::string& id) {
    for (auto& e : _catalog) {
        if (e.extensionId == id && e.status == ExtensionStatus::pendingInstall) {
            e.status = ExtensionStatus::active;
            e.downloads++;
            return true;
        }
    }
    return false;
}

bool MarketplaceManager::removeExtension(const std::string& id) {
    for (auto& e : _catalog) {
        if (e.extensionId == id &&
           (e.status == ExtensionStatus::active ||
            e.status == ExtensionStatus::disabled)) {
            e.status = ExtensionStatus::removed;
            return true;
        }
    }
    return false;
}

bool MarketplaceManager::enableExtension(const std::string& id) {
    for (auto& e : _catalog) {
        if (e.extensionId == id && e.status == ExtensionStatus::disabled) {
            e.status = ExtensionStatus::active;
            return true;
        }
    }
    return false;
}

bool MarketplaceManager::disableExtension(const std::string& id) {
    for (auto& e : _catalog) {
        if (e.extensionId == id && e.status == ExtensionStatus::active) {
            e.status = ExtensionStatus::disabled;
            return true;
        }
    }
    return false;
}

bool MarketplaceManager::updateExtension(const std::string& id,
                                          const std::string& newVersion) {
    for (auto& e : _catalog) {
        if (e.extensionId == id && e.status == ExtensionStatus::active) {
            _previousVersions[id] = e.version;
            e.version = newVersion;
            return true;
        }
    }
    return false;
}

bool MarketplaceManager::rollbackExtension(const std::string& id,
                                            const std::string& targetVersion) {
    auto it = _previousVersions.find(id);
    if (it == _previousVersions.end()) return false;
    for (auto& e : _catalog) {
        if (e.extensionId == id) {
            e.version = targetVersion;
            return true;
        }
    }
    return false;
}

const ExtensionRecord* MarketplaceManager::findExtension(const std::string& id) const {
    for (const auto& e : _catalog) if (e.extensionId == id) return &e;
    return nullptr;
}

std::vector<ExtensionRecord> MarketplaceManager::byType(ExtensionType type) const {
    std::vector<ExtensionRecord> r;
    for (const auto& e : _catalog) if (e.type == type) r.push_back(e);
    return r;
}

std::vector<ExtensionRecord> MarketplaceManager::byPublisher(
    const std::string& publisherId) const {
    std::vector<ExtensionRecord> r;
    for (const auto& e : _catalog) if (e.publisherId == publisherId) r.push_back(e);
    return r;
}

std::vector<ExtensionRecord> MarketplaceManager::topRated(size_t limit) const {
    auto sorted = _catalog;
    std::partial_sort(sorted.begin(),
                      sorted.begin() + static_cast<std::ptrdiff_t>(
                          std::min(limit, sorted.size())),
                      sorted.end(),
                      [](const ExtensionRecord& a, const ExtensionRecord& b) {
                          return a.rating > b.rating;
                      });
    sorted.resize(std::min(limit, sorted.size()));
    return sorted;
}

std::vector<ExtensionRecord> MarketplaceManager::trending(size_t limit) const {
    auto sorted = _catalog;
    std::partial_sort(sorted.begin(),
                      sorted.begin() + static_cast<std::ptrdiff_t>(
                          std::min(limit, sorted.size())),
                      sorted.end(),
                      [](const ExtensionRecord& a, const ExtensionRecord& b) {
                          return a.downloads > b.downloads;
                      });
    sorted.resize(std::min(limit, sorted.size()));
    return sorted;
}

const std::vector<ExtensionRecord>& MarketplaceManager::catalog() const {
    return _catalog;
}

size_t MarketplaceManager::installedCount() const {
    return static_cast<size_t>(std::count_if(
        _catalog.begin(), _catalog.end(),
        [](const ExtensionRecord& e) {
            return e.status == ExtensionStatus::active ||
                   e.status == ExtensionStatus::disabled;
        }));
}

} // namespace nexus::marketplace
