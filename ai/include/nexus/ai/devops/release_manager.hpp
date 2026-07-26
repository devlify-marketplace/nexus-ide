#ifndef NEXUS_RELEASE_MANAGER_HPP
#define NEXUS_RELEASE_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct ReleasePackage {
    std::string version; // "v1.2.0"
    std::string changelog;
    std::string sha256Checksum;
    std::vector<std::string> artifacts;
};

class ReleaseManager {
public:
    static ReleaseManager& instance();

    ReleasePackage prepareRelease(const std::string& versionTag);

private:
    ReleaseManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_RELEASE_MANAGER_HPP
