#ifndef NEXUS_GOLD_MASTER_MANAGER_HPP
#define NEXUS_GOLD_MASTER_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::release::gm {

// ── GoldMasterManager ─────────────────────────────────────────────────────────

enum class LockState { unlocked, pendingLock, frozen };

struct ComponentLock {
    std::string component;  // e.g. "Core Engine", "AI Subsystem", "Installer Config"
    std::string gitCommit;
    LockState   state{LockState::frozen};
};

struct GoldMasterStatus {
    std::string buildId;        // e.g. "NEXUS-1.0.0-GM"
    std::string buildTimestamp;
    bool        codeFrozen{true};
    bool        docsFrozen{true};
    bool        apiFrozen{true};
    bool        metadataFrozen{true};
    bool        readyForRelease{true};
};

class GoldMasterManager {
public:
    static GoldMasterManager& instance();

    ComponentLock registerComponent(const std::string& component, const std::string& commit);
    GoldMasterStatus certifyBuild(const std::string& buildId, const std::string& timestamp);

    bool isFullyFrozen() const;
    const std::vector<ComponentLock>& allLocks() const;
    const GoldMasterStatus& currentStatus() const;

private:
    GoldMasterManager() = default;
    std::vector<ComponentLock> _locks;
    GoldMasterStatus           _status;
};

// ── ArtifactVerificationManager ───────────────────────────────────────────────

struct GmArtifact {
    std::string targetOs;       // "Windows x64", "Linux x64", "macOS Universal"
    std::string artifactName;   // e.g. "nexus-ide-1.0.0-gm.msi"
    std::string sha512Hash;
    bool        signedCert{true};
    bool        manifestValid{true};
    bool        checksumMatches{true};
};

class ArtifactVerificationManager {
public:
    static ArtifactVerificationManager& instance();

    GmArtifact verifyArtifact(const std::string& os,
                               const std::string& name,
                               const std::string& hash,
                               bool signedCert,
                               bool manifestValid,
                               bool checksumMatches);

    size_t verifiedCount() const;
    bool allArtifactsValid() const;
    const std::vector<GmArtifact>& allArtifacts() const;

private:
    ArtifactVerificationManager() = default;
    std::vector<GmArtifact> _artifacts;
};

} // namespace nexus::release::gm
#endif // NEXUS_GOLD_MASTER_MANAGER_HPP
