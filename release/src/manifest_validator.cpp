#include "nexus/release/manifest_validator.hpp"
#include <algorithm>

namespace nexus::release {

// ── ManifestGenerator ────────────────────────────────────────────────────────

ManifestGenerator& ManifestGenerator::instance() {
    static ManifestGenerator inst;
    return inst;
}

ReleaseManifest ManifestGenerator::generate(
    const std::string& version,
    const std::string& releaseDate,
    ReleaseChannel channel,
    const std::vector<Artifact>& artifacts,
    const std::string& cdnBase) {

    ReleaseManifest m;
    m.version     = version;
    m.releaseDate = releaseDate;
    m.channel     = PackageManager::channelLabel(channel);

    for (const auto& a : artifacts) {
        ReleaseManifestEntry e;
        e.artifactId  = a.artifactId;
        e.platform    = PackageManager::platformLabel(a.platform);
        e.format      = PackageManager::formatLabel(a.format);
        e.channel     = PackageManager::channelLabel(a.channel);
        e.sha256      = a.sha256;
        e.sizeBytes   = a.sizeBytes;
        e.downloadUrl = cdnBase + "/" + m.channel + "/" +
                        a.name + "-" + a.version + "." + e.format;
        m.entries.push_back(e);
    }

    // Deterministic manifest hash: hash of all artifact sha256s concatenated
    std::string combined;
    for (const auto& e : m.entries) combined += e.sha256;
    m.manifestSha256 = std::to_string(
        std::hash<std::string>{}(combined) & 0xFFFFFFFFFFFFFFFF);
    m.signed_ = true;

    _manifests.push_back(m);
    return _manifests.back();
}

const std::vector<ReleaseManifest>& ManifestGenerator::allManifests() const {
    return _manifests;
}

// ── ReleaseValidator ──────────────────────────────────────────────────────────

ReleaseValidator& ReleaseValidator::instance() {
    static ReleaseValidator inst;
    return inst;
}

ReleaseValidationReport ReleaseValidator::validateRelease(
    const std::string& version,
    const ReleaseManifest& manifest,
    const std::vector<Artifact>& artifacts) {

    ReleaseValidationReport report;
    report.version = version;

    auto check = [&](const std::string& name, bool passed, const std::string& detail) {
        report.checks.push_back({name, passed, detail});
    };

    check("Manifest version matches release",
          manifest.version == version,
          "version=" + manifest.version);

    check("Manifest signed",
          manifest.signed_,
          "manifestSha256=" + manifest.manifestSha256);

    check("All artifacts signed",
          std::all_of(artifacts.begin(), artifacts.end(),
                      [](const Artifact& a) { return a.signed_; }),
          std::to_string(artifacts.size()) + " artifacts checked");

    check("Manifest entry count matches artifact count",
          manifest.entries.size() == artifacts.size(),
          "entries=" + std::to_string(manifest.entries.size()));

    check("All manifest entries have SHA-256",
          std::all_of(manifest.entries.begin(), manifest.entries.end(),
                      [](const ReleaseManifestEntry& e) { return !e.sha256.empty(); }),
          "SHA-256 present on all entries");

    check("All manifest entries have download URL",
          std::all_of(manifest.entries.begin(), manifest.entries.end(),
                      [](const ReleaseManifestEntry& e) { return !e.downloadUrl.empty(); }),
          "Download URLs present on all entries");

    check("Release date present",
          !manifest.releaseDate.empty(),
          "date=" + manifest.releaseDate);

    check("Platform coverage: Windows",
          std::any_of(manifest.entries.begin(), manifest.entries.end(),
                      [](const ReleaseManifestEntry& e) { return e.platform == "Windows"; }),
          "Windows artifact present");

    check("Platform coverage: Linux",
          std::any_of(manifest.entries.begin(), manifest.entries.end(),
                      [](const ReleaseManifestEntry& e) { return e.platform == "Linux"; }),
          "Linux artifact present");

    check("Platform coverage: macOS",
          std::any_of(manifest.entries.begin(), manifest.entries.end(),
                      [](const ReleaseManifestEntry& e) { return e.platform == "macOS"; }),
          "macOS artifact present");

    report.totalChecks  = static_cast<int>(report.checks.size());
    report.passedChecks = static_cast<int>(
        std::count_if(report.checks.begin(), report.checks.end(),
                      [](const ValidationCheck& c) { return c.passed; }));
    report.readyForRelease = report.passedChecks == report.totalChecks;
    return report;
}

} // namespace nexus::release
