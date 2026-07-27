#ifndef NEXUS_COMPAT_INTEROP_MANAGER_HPP
#define NEXUS_COMPAT_INTEROP_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::validation {

// ── CompatibilityValidationManager ───────────────────────────────────────────

enum class OsTarget {
    win10, win11,
    ubuntuLts, debian, fedora, archLinux, openSUSE,
    macosIntel, macosAppleSilicon,
    highDpi, multiMonitor, offlineMode,
};

struct OsValidationResult {
    OsTarget    target;
    std::string label;
    bool        coreOk{true};
    bool        renderOk{true};
    bool        inputOk{true};
    bool        pluginOk{true};
    bool        passed{true};
};

class CompatibilityValidationManager {
public:
    static CompatibilityValidationManager& instance();

    OsValidationResult validateTarget(OsTarget target,
                                       const std::string& label,
                                       bool core, bool render,
                                       bool input, bool plugin);

    size_t passedCount() const;
    const std::vector<OsValidationResult>& allResults() const;

private:
    CompatibilityValidationManager() = default;
    std::vector<OsValidationResult> _results;
};

// ── InteroperabilityManager ───────────────────────────────────────────────────

enum class IntegrationTarget {
    github, gitlab, bitbucket, azureDevops, selfHostedGit,
    docker, podman, kubernetes,
    sshRemoteDev, enterpriseAuthProvider,
};

struct InteropResult {
    IntegrationTarget target;
    std::string       label;
    bool              connectOk{true};
    bool              authOk{true};
    bool              syncOk{true};
    bool              passed{true};
};

class InteroperabilityManager {
public:
    static InteroperabilityManager& instance();

    InteropResult validateIntegration(IntegrationTarget target,
                                       const std::string& label,
                                       bool connect, bool auth, bool sync);

    size_t passedCount() const;
    const std::vector<InteropResult>& allResults() const;

private:
    InteroperabilityManager() = default;
    std::vector<InteropResult> _results;
};

} // namespace nexus::validation
#endif // NEXUS_COMPAT_INTEROP_MANAGER_HPP
