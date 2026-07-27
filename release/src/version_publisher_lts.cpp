#include "nexus/release/version_publisher_lts.hpp"

namespace nexus::release::v1 {

// ── VersionManager ────────────────────────────────────────────────────────────

VersionManager& VersionManager::instance() {
    static VersionManager inst;
    return inst;
}

VersionManifest VersionManager::setVersion(
    const std::string& semver,
    const std::string& buildNumber,
    const std::string& gitCommit,
    const std::string& releaseDate) {

    _manifest.semver = semver;
    _manifest.buildNumber = buildNumber;
    _manifest.gitCommit = gitCommit;
    _manifest.releaseDate = releaseDate;
    _manifest.isLts = true;
    _manifest.isProductionReady = true;
    return _manifest;
}

const VersionManifest& VersionManager::getManifest() const {
    return _manifest;
}

// ── ReleasePublisher ──────────────────────────────────────────────────────────

ReleasePublisher& ReleasePublisher::instance() {
    static ReleasePublisher inst;
    return inst;
}

PublicationStatus ReleasePublisher::publish(
    Channel channel,
    const std::string& name,
    const std::string& version,
    const std::string& url) {

    PublicationStatus status{channel, name, version, true, url, "2026-07-27T07:29:51Z"};
    _publications.push_back(status);
    return status;
}

size_t ReleasePublisher::publishedCount() const {
    return _publications.size();
}

const std::vector<PublicationStatus>& ReleasePublisher::allPublications() const {
    return _publications;
}

// ── LTSManager ────────────────────────────────────────────────────────────────

LTSManager& LTSManager::instance() {
    static LTSManager inst;
    return inst;
}

LtsPolicy LTSManager::configurePolicy(
    const std::string& version,
    int months,
    const std::string& eolDate,
    const std::string& patchFreq) {

    _policy.version = version;
    _policy.supportDurationMonths = months;
    _policy.EOLDate = eolDate;
    _policy.patchFrequency = patchFreq;
    _policy.active = true;
    return _policy;
}

const LtsPolicy& LTSManager::getPolicy() const {
    return _policy;
}

} // namespace nexus::release::v1
