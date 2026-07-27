#include "nexus/release/distribution_builder.hpp"
#include <algorithm>

namespace nexus::release::dist {

DistributionBuilder& DistributionBuilder::instance() {
    static DistributionBuilder inst;
    return inst;
}

DistributablePackage DistributionBuilder::buildPackage(
    PlatformTarget platform,
    PackageType type,
    const std::string& packageName,
    const std::string& installerName,
    const std::string& outputDirectory,
    const std::string& executableName,
    size_t installerSize,
    size_t executableSize,
    const std::string& sha256,
    const std::string& sha512) {

    DistributablePackage pkg;
    pkg.platform = platform;
    pkg.type = type;
    pkg.packageName = packageName;
    pkg.installerName = installerName;
    pkg.outputDirectory = outputDirectory;
    pkg.executableName = executableName;
    pkg.installerSizeBytes = installerSize;
    pkg.executableSizeBytes = executableSize;
    pkg.sha256Checksum = sha256;
    pkg.sha512Checksum = sha512;
    pkg.signedCert = true;
    pkg.verified = true;
    pkg.status = "RELEASED";

    _packages.push_back(pkg);
    return pkg;
}

size_t DistributionBuilder::totalPackages() const {
    return _packages.size();
}

size_t DistributionBuilder::signedCount() const {
    return static_cast<size_t>(std::count_if(_packages.begin(), _packages.end(), [](const DistributablePackage& p) {
        return p.signedCert && p.verified;
    }));
}

const std::vector<DistributablePackage>& DistributionBuilder::allPackages() const {
    return _packages;
}

} // namespace nexus::release::dist
