#include "nexus/marketplace/marketplace_security_analytics.hpp"
#include <algorithm>
#include <numeric>

namespace nexus::marketplace {

// ── MarketplaceSecurityManager ────────────────────────────────────────────────

MarketplaceSecurityManager& MarketplaceSecurityManager::instance() {
    static MarketplaceSecurityManager inst;
    return inst;
}

PublisherVerification MarketplaceSecurityManager::verifyPublisher(
    const std::string& publisherId,
    bool identityVerified,
    bool codeSigningValid,
    PublisherTier tier) {

    PublisherVerification v;
    v.publisherId       = publisherId;
    v.identityVerified  = identityVerified;
    v.codeSigningValid  = codeSigningValid;
    v.tier              = tier;
    _publishers.push_back(v);
    return v;
}

ExtensionSecurityReport MarketplaceSecurityManager::scanExtension(
    const std::string& extensionId,
    SecurityScanResult scanResult,
    bool signatureValid,
    const std::vector<PermissionLevel>& permissions) {

    // Validate permissions: system-level requires enterprise publisher
    const bool permValid = std::none_of(permissions.begin(), permissions.end(),
        [](PermissionLevel p) { return p == PermissionLevel::system; });

    ExtensionSecurityReport r;
    r.extensionId           = extensionId;
    r.scanResult            = scanResult;
    r.signatureValid        = signatureValid;
    r.permissionsValid      = permValid;
    r.sandboxed             = true;
    r.requestedPermissions  = permissions;
    r.approved              = (scanResult == SecurityScanResult::clean) &&
                               signatureValid && permValid;
    _reports.push_back(r);
    return _reports.back();
}

bool MarketplaceSecurityManager::approveExtension(const std::string& id) {
    for (auto& r : _reports) {
        if (r.extensionId == id) { r.approved = true; return true; }
    }
    return false;
}

bool MarketplaceSecurityManager::rejectExtension(const std::string& id) {
    for (auto& r : _reports) {
        if (r.extensionId == id) { r.approved = false; return true; }
    }
    return false;
}

const PublisherVerification* MarketplaceSecurityManager::findPublisher(
    const std::string& id) const {
    for (const auto& p : _publishers) if (p.publisherId == id) return &p;
    return nullptr;
}

const ExtensionSecurityReport* MarketplaceSecurityManager::findReport(
    const std::string& id) const {
    for (const auto& r : _reports) if (r.extensionId == id) return &r;
    return nullptr;
}

const std::vector<ExtensionSecurityReport>&
MarketplaceSecurityManager::allReports() const { return _reports; }

// ── MarketplaceAnalytics ──────────────────────────────────────────────────────

MarketplaceAnalytics& MarketplaceAnalytics::instance() {
    static MarketplaceAnalytics inst;
    return inst;
}

ExtensionAnalytics MarketplaceAnalytics::recordEvent(
    const std::string& extensionId,
    long long downloads,
    long long activeInstalls,
    long long dau,
    double avgRating,
    double revenueUsd) {

    ExtensionAnalytics& a = _analytics[extensionId];
    a.extensionId     = extensionId;
    a.totalDownloads  += downloads;
    a.activeInstalls  = activeInstalls;
    a.dailyActiveUsers = dau;
    a.averageRating   = avgRating;
    a.revenueUsd      += revenueUsd;
    return a;
}

ReviewRecord MarketplaceAnalytics::submitReview(
    const std::string& extensionId,
    const std::string& userId,
    double rating,
    const std::string& body,
    bool verifiedPurchase) {

    ReviewRecord r;
    r.reviewId         = "rev-" + std::to_string(_reviews.size() + 1);
    r.extensionId      = extensionId;
    r.userId           = userId;
    r.rating           = rating;
    r.body             = body;
    r.verifiedPurchase = verifiedPurchase;
    _reviews.push_back(r);

    // Update analytics review count
    _analytics[extensionId].reviewCount++;
    return r;
}

const ExtensionAnalytics* MarketplaceAnalytics::analyticsFor(
    const std::string& id) const {
    auto it = _analytics.find(id);
    return it != _analytics.end() ? &it->second : nullptr;
}

std::vector<ReviewRecord> MarketplaceAnalytics::reviewsFor(
    const std::string& id) const {
    std::vector<ReviewRecord> r;
    for (const auto& rev : _reviews)
        if (rev.extensionId == id) r.push_back(rev);
    return r;
}

double MarketplaceAnalytics::averageRatingFor(const std::string& id) const {
    auto reviews = reviewsFor(id);
    if (reviews.empty()) return 0.0;
    const double sum = std::accumulate(reviews.begin(), reviews.end(), 0.0,
        [](double acc, const ReviewRecord& r) { return acc + r.rating; });
    return sum / static_cast<double>(reviews.size());
}

const std::vector<ExtensionAnalytics>& MarketplaceAnalytics::allAnalytics() const {
    // Rebuild view vector on each call; production would cache this.
    static thread_local std::vector<ExtensionAnalytics> cache;
    cache.clear();
    cache.reserve(_analytics.size());
    for (const auto& [k, v] : _analytics) cache.push_back(v);
    return cache;
}

const std::vector<ReviewRecord>& MarketplaceAnalytics::allReviews() const {
    return _reviews;
}

} // namespace nexus::marketplace
