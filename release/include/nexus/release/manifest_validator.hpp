#ifndef NEXUS_MANIFEST_VALIDATOR_HPP
#define NEXUS_MANIFEST_VALIDATOR_HPP

#include "nexus/release/package_manager.hpp"
#include <string>
#include <vector>

namespace nexus::release {

// ── ManifestGenerator ────────────────────────────────────────────────────────

struct ReleaseManifestEntry {
    std::string artifactId;
    std::string platform;
    std::string format;
    std::string channel;
    std::string sha256;
    std::string downloadUrl;
    size_t      sizeBytes{0};
};

struct ReleaseManifest {
    std::string version;          // semver, e.g. "1.0.0"
    std::string releaseDate;
    std::string channel;
    std::vector<ReleaseManifestEntry> entries;
    std::string manifestSha256;   // signature over all entries
    bool        signed_{false};
};

class ManifestGenerator {
public:
    static ManifestGenerator& instance();

    ReleaseManifest generate(const std::string& version,
                              const std::string& releaseDate,
                              ReleaseChannel channel,
                              const std::vector<Artifact>& artifacts,
                              const std::string& cdnBase);

    const std::vector<ReleaseManifest>& allManifests() const;

private:
    ManifestGenerator() = default;
    std::vector<ReleaseManifest> _manifests;
};

// ── ReleaseValidator ──────────────────────────────────────────────────────────

struct ValidationCheck {
    std::string name;
    bool        passed{true};
    std::string detail;
};

struct ReleaseValidationReport {
    std::string version;
    std::vector<ValidationCheck> checks;
    int totalChecks{0};
    int passedChecks{0};
    bool readyForRelease{false};
};

class ReleaseValidator {
public:
    static ReleaseValidator& instance();

    ReleaseValidationReport validateRelease(const std::string& version,
                                             const ReleaseManifest& manifest,
                                             const std::vector<Artifact>& artifacts);

private:
    ReleaseValidator() = default;
};

} // namespace nexus::release

#endif // NEXUS_MANIFEST_VALIDATOR_HPP
