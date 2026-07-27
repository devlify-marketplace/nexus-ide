#ifndef NEXUS_VERSION_PUBLISHER_LTS_HPP
#define NEXUS_VERSION_PUBLISHER_LTS_HPP

#include <string>
#include <vector>

namespace nexus::release::v1 {

// ── VersionManager ────────────────────────────────────────────────────────────

struct VersionManifest {
    std::string semver;          // "1.0.0"
    std::string buildNumber;     // "1.0.0.20260727"
    std::string gitCommit;       // "f270036"
    std::string releaseDate;     // "2026-07-27"
    bool        isLts{true};
    bool        isProductionReady{true};
};

class VersionManager {
public:
    static VersionManager& instance();

    VersionManifest setVersion(const std::string& semver,
                               const std::string& buildNumber,
                               const std::string& gitCommit,
                               const std::string& releaseDate);

    const VersionManifest& getManifest() const;

private:
    VersionManager() = default;
    VersionManifest _manifest;
};

// ── ReleasePublisher ──────────────────────────────────────────────────────────

enum class Channel { stable, lts, enterprise };

struct PublicationStatus {
    Channel     channel;
    std::string channelName;
    std::string version;
    bool        published{true};
    std::string cdnUrl;
    std::string timestamp;
};

class ReleasePublisher {
public:
    static ReleasePublisher& instance();

    PublicationStatus publish(Channel channel,
                               const std::string& name,
                               const std::string& version,
                               const std::string& url);

    size_t publishedCount() const;
    const std::vector<PublicationStatus>& allPublications() const;

private:
    ReleasePublisher() = default;
    std::vector<PublicationStatus> _publications;
};

// ── LTSManager ────────────────────────────────────────────────────────────────

struct LtsPolicy {
    std::string version;             // "1.0.0-LTS"
    int         supportDurationMonths{36}; // 3 years LTS
    std::string EOLDate;             // "2029-07-27"
    std::string patchFrequency;      // "Monthly security & bug fixes"
    bool        active{true};
};

class LTSManager {
public:
    static LTSManager& instance();

    LtsPolicy configurePolicy(const std::string& version,
                              int months,
                              const std::string& eolDate,
                              const std::string& patchFreq);

    const LtsPolicy& getPolicy() const;

private:
    LTSManager() = default;
    LtsPolicy _policy;
};

} // namespace nexus::release::v1
#endif // NEXUS_VERSION_PUBLISHER_LTS_HPP
