#ifndef NEXUS_PACKAGE_MANAGER_HPP
#define NEXUS_PACKAGE_MANAGER_HPP

#include <string>
#include <vector>
#include <optional>

namespace nexus::release {

enum class TargetPlatform { windows, linux, macos };

enum class PackageFormat {
    // Windows
    msi, exe, portableZip, winget,
    // Linux
    appImage, flatpak, snap, deb, rpm, tarball,
    // macOS
    dmg, pkg, universalBinary,
};

enum class ReleaseChannel { stable, beta, nightly };

struct Artifact {
    std::string artifactId;
    std::string name;
    std::string version;
    TargetPlatform platform;
    PackageFormat  format;
    ReleaseChannel channel;
    std::string    filePath;      // output path
    std::string    sha256;        // populated after signing
    size_t         sizeBytes{0};
    bool           signed_{false};
    bool           validated{false};
};

class PackageManager {
public:
    static PackageManager& instance();

    Artifact createArtifact(const std::string& name,
                             const std::string& version,
                             TargetPlatform platform,
                             PackageFormat format,
                             ReleaseChannel channel,
                             const std::string& outputPath);

    const Artifact* findArtifact(const std::string& artifactId) const;
    std::vector<Artifact> artifactsForPlatform(TargetPlatform platform) const;
    std::vector<Artifact> artifactsForChannel(ReleaseChannel channel) const;
    const std::vector<Artifact>& allArtifacts() const;

    static std::string platformLabel(TargetPlatform p);
    static std::string formatLabel(PackageFormat f);
    static std::string channelLabel(ReleaseChannel c);

private:
    PackageManager() = default;
    std::vector<Artifact> _artifacts;
};

} // namespace nexus::release

#endif // NEXUS_PACKAGE_MANAGER_HPP
