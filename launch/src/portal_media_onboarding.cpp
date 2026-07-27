#include "nexus/launch/portal_media_onboarding.hpp"
#include <algorithm>

namespace nexus::launch {

// ── WebsiteDeploymentManager ──────────────────────────────────────────────────

WebsiteDeploymentManager& WebsiteDeploymentManager::instance() {
    static WebsiteDeploymentManager inst;
    return inst;
}

PortalEndpoint WebsiteDeploymentManager::registerEndpoint(
    PortalType type,
    const std::string& name,
    const std::string& url,
    bool deployed,
    bool sslVerified) {

    PortalEndpoint e{type, name, url, deployed, sslVerified};
    _endpoints.push_back(e);
    return e;
}

size_t WebsiteDeploymentManager::deployedCount() const {
    return static_cast<size_t>(std::count_if(
        _endpoints.begin(), _endpoints.end(),
        [](const PortalEndpoint& e) { return e.deployed && e.sslVerified; }));
}

bool WebsiteDeploymentManager::fullyReady() const {
    return !_endpoints.empty() && deployedCount() == _endpoints.size();
}

const std::vector<PortalEndpoint>& WebsiteDeploymentManager::allEndpoints() const {
    return _endpoints;
}

// ── MediaAssetManager ─────────────────────────────────────────────────────────

MediaAssetManager& MediaAssetManager::instance() {
    static MediaAssetManager inst;
    return inst;
}

MediaAsset MediaAssetManager::registerMedia(
    MediaType type,
    const std::string& title,
    const std::string& format,
    const std::string& path) {

    MediaAsset m{type, title, format, path, true};
    _media.push_back(m);
    return m;
}

size_t MediaAssetManager::approvedCount() const {
    return static_cast<size_t>(std::count_if(
        _media.begin(), _media.end(),
        [](const MediaAsset& m) { return m.approved; }));
}

const std::vector<MediaAsset>& MediaAssetManager::allMedia() const {
    return _media;
}

// ── OnboardingManager ─────────────────────────────────────────────────────────

OnboardingManager& OnboardingManager::instance() {
    static OnboardingManager inst;
    return inst;
}

OnboardingResource OnboardingManager::registerResource(
    OnboardingResourceType type,
    const std::string& title,
    const std::string& audience) {

    OnboardingResource r{type, title, audience, true};
    _resources.push_back(r);
    return r;
}

size_t OnboardingManager::verifiedCount() const {
    return static_cast<size_t>(std::count_if(
        _resources.begin(), _resources.end(),
        [](const OnboardingResource& r) { return r.verified; }));
}

const std::vector<OnboardingResource>& OnboardingManager::allResources() const {
    return _resources;
}

} // namespace nexus::launch
