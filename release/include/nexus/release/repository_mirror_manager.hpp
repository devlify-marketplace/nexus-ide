#ifndef NEXUS_REPOSITORY_MIRROR_MANAGER_HPP
#define NEXUS_REPOSITORY_MIRROR_MANAGER_HPP

#include "nexus/release/package_manager.hpp"
#include <string>
#include <vector>

namespace nexus::release {

// Extended channels for M192
enum class ExtendedChannel { stable, lts, beta, preview, nightly, internal };

struct ChannelConfig {
    std::string   channelId;
    ExtendedChannel type;
    std::string   latestVersion;
    std::string   feedUrl;
    bool          requiresApproval{false};
    bool          active{true};
};

// ── ReleaseChannelManager ─────────────────────────────────────────────────────

class ReleaseChannelManager {
public:
    static ReleaseChannelManager& instance();

    ChannelConfig registerChannel(ExtendedChannel type,
                                   const std::string& latestVersion,
                                   const std::string& feedUrl,
                                   bool requiresApproval = false);

    bool deactivateChannel(const std::string& channelId);
    const ChannelConfig* findChannel(ExtendedChannel type) const;
    const std::vector<ChannelConfig>& allChannels() const;

private:
    ReleaseChannelManager() = default;
    std::vector<ChannelConfig> _channels;
};

// ── Mirror & Repository ───────────────────────────────────────────────────────

enum class MirrorStatus { healthy, degraded, offline };

struct MirrorRecord {
    std::string mirrorId;
    std::string name;
    std::string region;
    std::string baseUrl;
    MirrorStatus status{MirrorStatus::healthy};
    double latencyMs{0.0};
    size_t totalDownloads{0};
};

class RepositoryManager {
public:
    static RepositoryManager& instance();

    MirrorRecord addMirror(const std::string& name,
                            const std::string& region,
                            const std::string& baseUrl,
                            double latencyMs);

    bool markMirrorDegraded(const std::string& mirrorId);
    bool markMirrorOffline(const std::string& mirrorId);
    bool markMirrorHealthy(const std::string& mirrorId);

    MirrorRecord* bestMirror(const std::string& preferredRegion = "");
    const std::vector<MirrorRecord>& allMirrors() const;
    size_t healthyMirrorCount() const;

private:
    RepositoryManager() = default;
    std::vector<MirrorRecord> _mirrors;
};

// ── IntegrityValidator ────────────────────────────────────────────────────────

enum class HashAlgorithm { sha256, sha512 };

struct IntegrityResult {
    std::string artifactId;
    HashAlgorithm algorithm;
    std::string   computedHash;
    std::string   expectedHash;
    bool          tamperDetected{false};
    bool          valid{false};
};

class IntegrityValidator {
public:
    static IntegrityValidator& instance();

    IntegrityResult validate(const std::string& artifactId,
                              const std::string& computedHash,
                              const std::string& expectedHash,
                              HashAlgorithm algorithm = HashAlgorithm::sha256);

    bool isTampered(const std::string& artifactId) const;
    const std::vector<IntegrityResult>& allResults() const;

private:
    IntegrityValidator() = default;
    std::vector<IntegrityResult> _results;
};

} // namespace nexus::release
#endif // NEXUS_REPOSITORY_MIRROR_MANAGER_HPP
