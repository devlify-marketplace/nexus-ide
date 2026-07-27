#ifndef NEXUS_DISTRIBUTION_BUILDER_HPP
#define NEXUS_DISTRIBUTION_BUILDER_HPP

#include <string>
#include <vector>

namespace nexus::release::dist {

enum class PlatformTarget {
    windowsX64, windowsArm64,
    linuxX64, linuxArm64,
    macosIntel, macosAppleSilicon, macosUniversal
};

enum class PackageType {
    msi, exeInstaller, portableZip, portableExe,
    deb, rpm, appImage, flatpak, snap, tarGz,
    dmg, pkg
};

struct DistributablePackage {
    PlatformTarget platform;
    PackageType    type;
    std::string    packageName;
    std::string    installerName;
    std::string    outputDirectory;
    std::string    executableName;
    size_t         installerSizeBytes{0};
    size_t         executableSizeBytes{0};
    std::string    sha256Checksum;
    std::string    sha512Checksum;
    bool           signedCert{true};
    bool           verified{true};
    std::string    status; // "RELEASED"
};

class DistributionBuilder {
public:
    static DistributionBuilder& instance();

    DistributablePackage buildPackage(
        PlatformTarget platform,
        PackageType type,
        const std::string& packageName,
        const std::string& installerName,
        const std::string& outputDirectory,
        const std::string& executableName,
        size_t installerSize,
        size_t executableSize,
        const std::string& sha256,
        const std::string& sha512);

    size_t totalPackages() const;
    size_t signedCount() const;
    const std::vector<DistributablePackage>& allPackages() const;

private:
    DistributionBuilder() = default;
    std::vector<DistributablePackage> _packages;
};

} // namespace nexus::release::dist
#endif // NEXUS_DISTRIBUTION_BUILDER_HPP
