#ifndef NEXUS_RELEASE_PREPARATION_MANAGER_HPP
#define NEXUS_RELEASE_PREPARATION_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::launch {

// ── ReleasePreparationManager ─────────────────────────────────────────────────

enum class ReleaseArtifactType {
    windowsMsi, windowsExe, linuxDeb, linuxRpm, linuxAppImage,
    linuxFlatpak, linuxSnap, macosDmg, macosPkg, sourceArchive,
};

struct ReleaseArtifact {
    ReleaseArtifactType type;
    std::string         filename;
    std::string         sha256;
    std::string         version;
    size_t              sizeBytes{0};
    bool                signed_{true};
    bool                verified{true};
};

struct DeploymentTarget {
    std::string label;      // "Release Server", "Download Mirror US-East", …
    std::string url;
    bool        reachable{true};
    bool        synchronized{true};
};

class ReleasePreparationManager {
public:
    static ReleasePreparationManager& instance();

    ReleaseArtifact registerArtifact(ReleaseArtifactType type,
                                      const std::string& filename,
                                      const std::string& sha256,
                                      const std::string& version,
                                      size_t sizeBytes);

    DeploymentTarget addDeploymentTarget(const std::string& label,
                                          const std::string& url,
                                          bool reachable,
                                          bool synchronized);

    size_t signedArtifactCount()   const;
    size_t verifiedArtifactCount() const;
    size_t reachableTargetCount()  const;

    const std::vector<ReleaseArtifact>&   allArtifacts() const;
    const std::vector<DeploymentTarget>&  allTargets()   const;

private:
    ReleasePreparationManager() = default;
    std::vector<ReleaseArtifact>  _artifacts;
    std::vector<DeploymentTarget> _targets;
};

// ── LaunchManager ─────────────────────────────────────────────────────────────

enum class LaunchGateStatus { pending, passed, failed };

struct LaunchGate {
    std::string      domain;
    std::string      description;
    LaunchGateStatus status{LaunchGateStatus::pending};
};

struct LaunchReadinessReport {
    std::string version;
    std::vector<LaunchGate> gates;
    int  totalGates{0};
    int  passedGates{0};
    bool launchApproved{false};
};

class LaunchManager {
public:
    static LaunchManager& instance();

    LaunchGate addGate(const std::string& domain,
                        const std::string& description,
                        bool passed);

    LaunchReadinessReport generateReport(const std::string& version,
                                          const std::vector<LaunchGate>& gates);

    const std::vector<LaunchGate>& allGates() const;

private:
    LaunchManager() = default;
    std::vector<LaunchGate> _gates;
};

} // namespace nexus::launch
#endif // NEXUS_RELEASE_PREPARATION_MANAGER_HPP
