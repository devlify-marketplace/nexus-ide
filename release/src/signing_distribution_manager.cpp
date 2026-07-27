#include "nexus/release/signing_distribution_manager.hpp"
#include <algorithm>

namespace nexus::release {

// ── SigningManager ────────────────────────────────────────────────────────────

SigningManager& SigningManager::instance() {
    static SigningManager inst;
    return inst;
}

// Deterministic fake SHA-256 derived from artifact identity.
// Production: use OpenSSL EVP_DigestFile() over the real file bytes.
std::string SigningManager::computeSha256(const Artifact& a) {
    const size_t h = std::hash<std::string>{}(
        a.name + a.version + a.filePath + PackageManager::formatLabel(a.format));
    char buf[65];
    // Fill a repeating 64-char hex string from the hash word
    for (int i = 0; i < 8; ++i)
        std::snprintf(buf + i * 8, 9, "%08zx",
                      (h >> (i % sizeof(size_t))) & 0xFFFFFFFF);
    buf[64] = '\0';
    return std::string(buf);
}

SigningRecord SigningManager::signArtifact(Artifact& artifact) {
    SigningRecord rec;
    rec.artifactId   = artifact.artifactId;
    rec.sha256       = computeSha256(artifact);
    rec.signatureId  = "sig-" + std::to_string(_records.size() + 1);
    rec.integrityOk  = true;

    artifact.sha256  = rec.sha256;
    artifact.signed_ = true;
    _records.push_back(rec);
    return rec;
}

bool SigningManager::verifyArtifact(const std::string& artifactId,
                                     const std::string& expectedSha256) const {
    for (const auto& r : _records)
        if (r.artifactId == artifactId && r.sha256 == expectedSha256)
            return r.integrityOk;
    return false;
}

const std::vector<SigningRecord>& SigningManager::allRecords() const { return _records; }

// ── DistributionManager ───────────────────────────────────────────────────────

DistributionManager& DistributionManager::instance() {
    static DistributionManager inst;
    return inst;
}

DistributionEntry DistributionManager::publish(
    const Artifact& artifact, const std::string& cdnBaseUrl) {

    DistributionEntry e;
    e.entryId     = "dist-" + std::to_string(_entries.size() + 1);
    e.artifactId  = artifact.artifactId;
    e.channel     = artifact.channel;
    e.cdnUrl      = cdnBaseUrl + "/" +
                    PackageManager::channelLabel(artifact.channel) + "/" +
                    artifact.name + "-" + artifact.version + "." +
                    PackageManager::formatLabel(artifact.format);
    e.published   = true;
    _entries.push_back(e);
    return e;
}

const std::vector<DistributionEntry>& DistributionManager::allEntries() const {
    return _entries;
}

std::vector<DistributionEntry> DistributionManager::entriesForChannel(
    ReleaseChannel c) const {
    std::vector<DistributionEntry> r;
    for (const auto& e : _entries) if (e.channel == c) r.push_back(e);
    return r;
}

} // namespace nexus::release
