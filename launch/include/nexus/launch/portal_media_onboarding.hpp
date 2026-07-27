#ifndef NEXUS_PORTAL_MEDIA_ONBOARDING_HPP
#define NEXUS_PORTAL_MEDIA_ONBOARDING_HPP

#include <string>
#include <vector>

namespace nexus::launch {

// ── WebsiteDeploymentManager ──────────────────────────────────────────────────

enum class PortalType {
    download, documentation, marketplace, support, developer, enterprise, privacy, terms,
};

struct PortalEndpoint {
    PortalType  type;
    std::string name;
    std::string url;
    bool        deployed{true};
    bool        sslVerified{true};
};

class WebsiteDeploymentManager {
public:
    static WebsiteDeploymentManager& instance();

    PortalEndpoint registerEndpoint(PortalType type,
                                     const std::string& name,
                                     const std::string& url,
                                     bool deployed = true,
                                     bool sslVerified = true);

    size_t deployedCount() const;
    bool fullyReady() const;
    const std::vector<PortalEndpoint>& allEndpoints() const;

private:
    WebsiteDeploymentManager() = default;
    std::vector<PortalEndpoint> _endpoints;
};

// ── MediaAssetManager ─────────────────────────────────────────────────────────

enum class MediaType { screenshot, launchVideo, featureOverview, archDiagram, marketing, social };

struct MediaAsset {
    MediaType   type;
    std::string title;
    std::string format; // e.g. "PNG", "MP4", "SVG"
    std::string path;
    bool        approved{true};
};

class MediaAssetManager {
public:
    static MediaAssetManager& instance();

    MediaAsset registerMedia(MediaType type,
                             const std::string& title,
                             const std::string& format,
                             const std::string& path);

    size_t approvedCount() const;
    const std::vector<MediaAsset>& allMedia() const;

private:
    MediaAssetManager() = default;
    std::vector<MediaAsset> _media;
};

// ── OnboardingManager ─────────────────────────────────────────────────────────

enum class OnboardingResourceType {
    quickStart, firstRunWizard, interactiveWalkthrough,
    tutorialProject, sampleWorkspace, pluginExample,
};

struct OnboardingResource {
    OnboardingResourceType type;
    std::string            title;
    std::string            targetAudience;
    bool                   verified{true};
};

class OnboardingManager {
public:
    static OnboardingManager& instance();

    OnboardingResource registerResource(OnboardingResourceType type,
                                         const std::string& title,
                                         const std::string& audience);

    size_t verifiedCount() const;
    const std::vector<OnboardingResource>& allResources() const;

private:
    OnboardingManager() = default;
    std::vector<OnboardingResource> _resources;
};

} // namespace nexus::launch
#endif // NEXUS_PORTAL_MEDIA_ONBOARDING_HPP
