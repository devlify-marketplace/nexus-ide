#include "nexus/release/mobile_distribution_builder.hpp"
#include <algorithm>

namespace nexus::release::mobile {

MobileDistributionBuilder& MobileDistributionBuilder::instance() {
    static MobileDistributionBuilder inst;
    return inst;
}

MobileDistributablePackage MobileDistributionBuilder::buildMobilePackage(
    MobilePlatform platform,
    MobilePackageType type,
    const std::string& packageName,
    const std::string& outputDirectory,
    size_t packageSizeBytes) {

    MobileDistributablePackage pkg;
    pkg.platform = platform;
    pkg.type = type;
    pkg.packageName = packageName;
    pkg.outputDirectory = outputDirectory;
    pkg.packageSizeBytes = packageSizeBytes;
    pkg.signedCert = true;
    pkg.verified = true;
    pkg.status = "RELEASED";

    _packages.push_back(pkg);
    return pkg;
}

size_t MobileDistributionBuilder::totalPackages() const {
    return _packages.size();
}

size_t MobileDistributionBuilder::signedCount() const {
    return static_cast<size_t>(std::count_if(_packages.begin(), _packages.end(), [](const MobileDistributablePackage& p) {
        return p.signedCert && p.verified;
    }));
}

const std::vector<MobileDistributablePackage>& MobileDistributionBuilder::allPackages() const {
    return _packages;
}

} // namespace nexus::release::mobile
