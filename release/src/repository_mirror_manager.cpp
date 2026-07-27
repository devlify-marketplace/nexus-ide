#include "nexus/release/repository_mirror_manager.hpp"
#include <algorithm>

namespace nexus::release {

// ── ReleaseChannelManager ────────────────────────────────────────────────────

ReleaseChannelManager& ReleaseChannelManager::instance() {
    static ReleaseChannelManager inst;
    return inst;
}

ChannelConfig ReleaseChannelManager::registerChannel(
    ExtendedChannel type, const std::string& latestVersion,
    const std::string& feedUrl, bool requiresApproval) {

    ChannelConfig c;
    c.channelId        = "ch-" + std::to_string(_channels.size() + 1);
    c.type             = type;
    c.latestVersion    = latestVersion;
    c.feedUrl          = feedUrl;
    c.requiresApproval = requiresApproval;
    c.active           = true;
    _channels.push_back(c);
    return _channels.back();
}

bool ReleaseChannelManager::deactivateChannel(const std::string& channelId) {
    for (auto& c : _channels) {
        if (c.channelId == channelId) { c.active = false; return true; }
    }
    return false;
}

const ChannelConfig* ReleaseChannelManager::findChannel(ExtendedChannel type) const {
    for (const auto& c : _channels) if (c.type == type) return &c;
    return nullptr;
}

const std::vector<ChannelConfig>& ReleaseChannelManager::allChannels() const {
    return _channels;
}

// ── RepositoryManager / MirrorRecord ─────────────────────────────────────────

RepositoryManager& RepositoryManager::instance() {
    static RepositoryManager inst;
    return inst;
}

MirrorRecord RepositoryManager::addMirror(const std::string& name,
                                            const std::string& region,
                                            const std::string& baseUrl,
                                            double latencyMs) {
    MirrorRecord m;
    m.mirrorId  = "mirror-" + std::to_string(_mirrors.size() + 1);
    m.name      = name;
    m.region    = region;
    m.baseUrl   = baseUrl;
    m.status    = MirrorStatus::healthy;
    m.latencyMs = latencyMs;
    m.totalDownloads = 0;
    _mirrors.push_back(m);
    return _mirrors.back();
}

bool RepositoryManager::markMirrorDegraded(const std::string& mirrorId) {
    for (auto& m : _mirrors) {
        if (m.mirrorId == mirrorId) { m.status = MirrorStatus::degraded; return true; }
    }
    return false;
}

bool RepositoryManager::markMirrorOffline(const std::string& mirrorId) {
    for (auto& m : _mirrors) {
        if (m.mirrorId == mirrorId) { m.status = MirrorStatus::offline; return true; }
    }
    return false;
}

bool RepositoryManager::markMirrorHealthy(const std::string& mirrorId) {
    for (auto& m : _mirrors) {
        if (m.mirrorId == mirrorId) { m.status = MirrorStatus::healthy; return true; }
    }
    return false;
}

MirrorRecord* RepositoryManager::bestMirror(const std::string& preferredRegion) {
    MirrorRecord* best = nullptr;
    for (auto& m : _mirrors) {
        if (m.status != MirrorStatus::healthy) continue;
        if (!preferredRegion.empty() && m.region == preferredRegion) return &m;
        if (!best || m.latencyMs < best->latencyMs) best = &m;
    }
    return best;
}

const std::vector<MirrorRecord>& RepositoryManager::allMirrors() const {
    return _mirrors;
}

size_t RepositoryManager::healthyMirrorCount() const {
    return static_cast<size_t>(std::count_if(
        _mirrors.begin(), _mirrors.end(),
        [](const MirrorRecord& m) { return m.status == MirrorStatus::healthy; }));
}

// ── IntegrityValidator ────────────────────────────────────────────────────────

IntegrityValidator& IntegrityValidator::instance() {
    static IntegrityValidator inst;
    return inst;
}

IntegrityResult IntegrityValidator::validate(
    const std::string& artifactId,
    const std::string& computedHash,
    const std::string& expectedHash,
    HashAlgorithm algorithm) {

    IntegrityResult r;
    r.artifactId      = artifactId;
    r.algorithm       = algorithm;
    r.computedHash    = computedHash;
    r.expectedHash    = expectedHash;
    r.tamperDetected  = (computedHash != expectedHash);
    r.valid           = !r.tamperDetected;
    _results.push_back(r);
    return r;
}

bool IntegrityValidator::isTampered(const std::string& artifactId) const {
    for (const auto& r : _results)
        if (r.artifactId == artifactId) return r.tamperDetected;
    return false;
}

const std::vector<IntegrityResult>& IntegrityValidator::allResults() const {
    return _results;
}

} // namespace nexus::release
