#ifndef NEXUS_MARKETPLACE_SECURITY_ANALYTICS_HPP
#define NEXUS_MARKETPLACE_SECURITY_ANALYTICS_HPP

#include "nexus/marketplace/marketplace_manager.hpp"
#include <string>
#include <vector>
#include <unordered_map>

namespace nexus::marketplace {

// ── MarketplaceSecurityManager ────────────────────────────────────────────────

enum class SecurityScanResult { clean, suspicious, malware };
enum class PermissionLevel    { none, readOnly, readWrite, network, system };

struct PublisherVerification {
    std::string publisherId;
    bool        identityVerified{false};
    bool        codeSigningValid{false};
    PublisherTier tier{PublisherTier::community};
};

struct ExtensionSecurityReport {
    std::string     extensionId;
    SecurityScanResult scanResult{SecurityScanResult::clean};
    bool            signatureValid{false};
    bool            permissionsValid{false};
    bool            sandboxed{true};
    std::vector<PermissionLevel> requestedPermissions;
    bool            approved{false};
};

class MarketplaceSecurityManager {
public:
    static MarketplaceSecurityManager& instance();

    PublisherVerification verifyPublisher(const std::string& publisherId,
                                           bool identityVerified,
                                           bool codeSigningValid,
                                           PublisherTier tier);

    ExtensionSecurityReport scanExtension(
        const std::string& extensionId,
        SecurityScanResult scanResult,
        bool signatureValid,
        const std::vector<PermissionLevel>& permissions);

    bool approveExtension(const std::string& extensionId);
    bool rejectExtension(const std::string& extensionId);

    const PublisherVerification*    findPublisher(const std::string& id) const;
    const ExtensionSecurityReport*  findReport(const std::string& extId) const;
    const std::vector<ExtensionSecurityReport>& allReports() const;

private:
    MarketplaceSecurityManager() = default;
    std::vector<PublisherVerification>   _publishers;
    std::vector<ExtensionSecurityReport> _reports;
};

// ── MarketplaceAnalytics ──────────────────────────────────────────────────────

struct ExtensionAnalytics {
    std::string extensionId;
    long long   totalDownloads{0};
    long long   activeInstalls{0};
    long long   dailyActiveUsers{0};
    double      averageRating{0.0};
    int         reviewCount{0};
    double      revenueUsd{0.0};
    int         crashReports{0};
};

struct ReviewRecord {
    std::string reviewId;
    std::string extensionId;
    std::string userId;
    double      rating{0.0};   // 1.0–5.0
    std::string body;
    bool        verifiedPurchase{false};
};

class MarketplaceAnalytics {
public:
    static MarketplaceAnalytics& instance();

    ExtensionAnalytics recordEvent(const std::string& extensionId,
                                    long long downloads,
                                    long long activeInstalls,
                                    long long dau,
                                    double avgRating,
                                    double revenueUsd);

    ReviewRecord submitReview(const std::string& extensionId,
                               const std::string& userId,
                               double rating,
                               const std::string& body,
                               bool verifiedPurchase = false);

    const ExtensionAnalytics* analyticsFor(const std::string& extensionId) const;
    std::vector<ReviewRecord> reviewsFor(const std::string& extensionId) const;
    double averageRatingFor(const std::string& extensionId) const;

    const std::vector<ExtensionAnalytics>& allAnalytics() const;
    const std::vector<ReviewRecord>&       allReviews()   const;

private:
    MarketplaceAnalytics() = default;
    std::unordered_map<std::string, ExtensionAnalytics> _analytics;
    std::vector<ReviewRecord>                            _reviews;
};

} // namespace nexus::marketplace
#endif // NEXUS_MARKETPLACE_SECURITY_ANALYTICS_HPP
