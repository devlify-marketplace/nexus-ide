#ifndef NEXUS_V2_0_RELEASE_CERTIFICATION_HPP
#define NEXUS_V2_0_RELEASE_CERTIFICATION_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::v2_0_release {

struct LanguageSupportRating {
    std::string language;
    std::string ratingStars; // e.g. "⭐⭐⭐⭐⭐"
    std::string primaryRole;
    bool isNativeSupported{true};
};

struct Milestone216Summary {
    size_t totalMilestonesPassed{8};
    bool allTestsPassed{true};
    std::string releaseTag;
    std::vector<LanguageSupportRating> supportedLanguages;
};

class ReleaseCertificationEngineV2 {
public:
    ReleaseCertificationEngineV2();
    ~ReleaseCertificationEngineV2();

    Milestone216Summary executeV2_0Certification();

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::v2_0_release

#endif // NEXUS_V2_0_RELEASE_CERTIFICATION_HPP
