#include "nexus/release/package_manager.hpp"
#include <algorithm>

namespace nexus::release {

PackageManager& PackageManager::instance() {
    static PackageManager inst;
    return inst;
}

Artifact PackageManager::createArtifact(
    const std::string& name,
    const std::string& version,
    TargetPlatform platform,
    PackageFormat format,
    ReleaseChannel channel,
    const std::string& outputPath) {

    Artifact a;
    a.artifactId = "art-" + std::to_string(
        std::hash<std::string>{}(name + version + outputPath) & 0xFFFFFF);
    a.name       = name;
    a.version    = version;
    a.platform   = platform;
    a.format     = format;
    a.channel    = channel;
    a.filePath   = outputPath;
    a.sizeBytes  = 0;
    a.signed_    = false;
    a.validated  = false;
    _artifacts.push_back(a);
    return _artifacts.back();
}

const Artifact* PackageManager::findArtifact(const std::string& id) const {
    for (const auto& a : _artifacts) if (a.artifactId == id) return &a;
    return nullptr;
}

std::vector<Artifact> PackageManager::artifactsForPlatform(TargetPlatform p) const {
    std::vector<Artifact> r;
    for (const auto& a : _artifacts) if (a.platform == p) r.push_back(a);
    return r;
}

std::vector<Artifact> PackageManager::artifactsForChannel(ReleaseChannel c) const {
    std::vector<Artifact> r;
    for (const auto& a : _artifacts) if (a.channel == c) r.push_back(a);
    return r;
}

const std::vector<Artifact>& PackageManager::allArtifacts() const { return _artifacts; }

std::string PackageManager::platformLabel(TargetPlatform p) {
    switch (p) {
        case TargetPlatform::windows: return "Windows";
        case TargetPlatform::linux:   return "Linux";
        case TargetPlatform::macos:   return "macOS";
        default:                       return "Unknown";
    }
}

std::string PackageManager::formatLabel(PackageFormat f) {
    switch (f) {
        case PackageFormat::msi:           return "MSI";
        case PackageFormat::exe:           return "EXE";
        case PackageFormat::portableZip:   return "ZIP";
        case PackageFormat::winget:        return "Winget";
        case PackageFormat::appImage:      return "AppImage";
        case PackageFormat::flatpak:       return "Flatpak";
        case PackageFormat::snap:          return "Snap";
        case PackageFormat::deb:           return "DEB";
        case PackageFormat::rpm:           return "RPM";
        case PackageFormat::tarball:       return "Tarball";
        case PackageFormat::dmg:           return "DMG";
        case PackageFormat::pkg:           return "PKG";
        case PackageFormat::universalBinary: return "Universal";
        default:                            return "Unknown";
    }
}

std::string PackageManager::channelLabel(ReleaseChannel c) {
    switch (c) {
        case ReleaseChannel::stable:  return "stable";
        case ReleaseChannel::beta:    return "beta";
        case ReleaseChannel::nightly: return "nightly";
        default:                       return "unknown";
    }
}

} // namespace nexus::release
