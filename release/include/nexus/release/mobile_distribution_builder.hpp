#ifndef NEXUS_MOBILE_DISTRIBUTION_BUILDER_HPP
#define NEXUS_MOBILE_DISTRIBUTION_BUILDER_HPP

#include <string>
#include <vector>

namespace nexus::release::mobile {

enum class MobilePlatform {
    androidPhone, androidTablet, wearOS, foldables, chromeOS,
    iPhone, iPad, appleWatch
};

enum class MobilePackageType {
    apkUniversal, apkSplit, aabBundle, ipaUniversal, ipaiPhone, ipaiPad, watchCompanionApp
};

struct MobileDistributablePackage {
    MobilePlatform    platform;
    MobilePackageType type;
    std::string       packageName;
    std::string       outputDirectory;
    size_t            packageSizeBytes{0};
    bool              signedCert{true};
    bool              verified{true};
    std::string       status; // "RELEASED"
};

class MobileDistributionBuilder {
public:
    static MobileDistributionBuilder& instance();

    MobileDistributablePackage buildMobilePackage(
        MobilePlatform platform,
        MobilePackageType type,
        const std::string& packageName,
        const std::string& outputDirectory,
        size_t packageSizeBytes);

    size_t totalPackages() const;
    size_t signedCount() const;
    const std::vector<MobileDistributablePackage>& allPackages() const;

private:
    MobileDistributionBuilder() = default;
    std::vector<MobileDistributablePackage> _packages;
};

} // namespace nexus::release::mobile
#endif // NEXUS_MOBILE_DISTRIBUTION_BUILDER_HPP
