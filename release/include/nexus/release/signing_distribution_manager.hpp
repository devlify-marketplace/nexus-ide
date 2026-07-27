#ifndef NEXUS_SIGNING_DISTRIBUTION_MANAGER_HPP
#define NEXUS_SIGNING_DISTRIBUTION_MANAGER_HPP

#include "nexus/release/package_manager.hpp"
#include <string>
#include <vector>

namespace nexus::release {

// ── SigningManager ────────────────────────────────────────────────────────────

struct SigningRecord {
    std::string artifactId;
    std::string sha256;
    std::string signatureId;    // e.g. "sig-0001"
    bool        integrityOk{false};
};

class SigningManager {
public:
    static SigningManager& instance();

    SigningRecord signArtifact(Artifact& artifact);
    bool verifyArtifact(const std::string& artifactId,
                         const std::string& expectedSha256) const;

    const std::vector<SigningRecord>& allRecords() const;

private:
    SigningManager() = default;
    std::vector<SigningRecord> _records;

    static std::string computeSha256(const Artifact& a);
};

// ── DistributionManager ───────────────────────────────────────────────────────

struct DistributionEntry {
    std::string entryId;
    std::string artifactId;
    ReleaseChannel channel;
    std::string    cdnUrl;
    bool           published{false};
};

class DistributionManager {
public:
    static DistributionManager& instance();

    DistributionEntry publish(const Artifact& artifact,
                               const std::string& cdnBaseUrl);

    const std::vector<DistributionEntry>& allEntries() const;
    std::vector<DistributionEntry> entriesForChannel(ReleaseChannel c) const;

private:
    DistributionManager() = default;
    std::vector<DistributionEntry> _entries;
};

} // namespace nexus::release

#endif // NEXUS_SIGNING_DISTRIBUTION_MANAGER_HPP
