#ifndef NEXUS_RELEASE_VALIDATORS_HPP
#define NEXUS_RELEASE_VALIDATORS_HPP

#include <string>
#include <vector>

namespace nexus::release::certification {

// ── Installer formats + OS targets ───────────────────────────────────────────

enum class InstallerFormat {
    windowsMsi, windowsExe, windowsPortable,
    linuxDeb, linuxRpm, linuxAppImage, linuxFlatpak, linuxSnap,
    macosDmg, macosPkg,
};

enum class TargetOsVariant {
    win10, win11,
    ubuntu2204, debian12, fedora39, archLinux, openSUSE,
    macosIntel, macosAppleSilicon,
};

// ── InstallerValidator ────────────────────────────────────────────────────────

struct InstallerCheckResult {
    InstallerFormat format;
    bool            integrityOk{true};
    bool            signatureOk{true};
    bool            silentInstallOk{true};
    bool            uninstallOk{true};
    bool            upgradeOk{true};
    bool            passed{true};
};

class InstallerValidator {
public:
    static InstallerValidator& instance();

    InstallerCheckResult validateInstaller(InstallerFormat format,
                                            bool integrity,
                                            bool signature,
                                            bool silentInstall,
                                            bool uninstall,
                                            bool upgrade);

    const std::vector<InstallerCheckResult>& allResults() const;
    size_t passedCount()  const;
    size_t failedCount()  const;

private:
    InstallerValidator() = default;
    std::vector<InstallerCheckResult> _results;
};

// ── CompatibilityValidator ────────────────────────────────────────────────────

struct OsCompatResult {
    TargetOsVariant os;
    std::string     label;
    bool            coreOk{true};
    bool            installerOk{true};
    bool            updateOk{true};
    bool            pluginOk{true};
    bool            aiOk{true};
    bool            passed{true};
};

class CompatibilityValidator {
public:
    static CompatibilityValidator& instance();

    OsCompatResult validateOs(TargetOsVariant os,
                               const std::string& label,
                               bool core, bool installer,
                               bool update, bool plugin, bool ai);

    const std::vector<OsCompatResult>& allResults() const;
    size_t passedCount() const;

private:
    CompatibilityValidator() = default;
    std::vector<OsCompatResult> _results;
};

// ── MarketplaceValidator ──────────────────────────────────────────────────────

struct MarketplaceCheckResult {
    std::string check;
    bool        passed{true};
    std::string detail;
};

class MarketplaceValidator {
public:
    static MarketplaceValidator& instance();

    MarketplaceCheckResult validateCheck(const std::string& check,
                                          bool passed,
                                          const std::string& detail = "");

    const std::vector<MarketplaceCheckResult>& allChecks() const;
    size_t passedCount() const;

private:
    MarketplaceValidator() = default;
    std::vector<MarketplaceCheckResult> _checks;
};

// ── SecurityCertification ─────────────────────────────────────────────────────

struct SecurityCheck {
    std::string area;
    bool        passed{true};
    std::string detail;
};

class SecurityCertification {
public:
    static SecurityCertification& instance();

    SecurityCheck auditArea(const std::string& area,
                             bool passed,
                             const std::string& detail = "");

    const std::vector<SecurityCheck>& allChecks() const;
    size_t passedCount() const;
    bool   fullyCertified() const;

private:
    SecurityCertification() = default;
    std::vector<SecurityCheck> _checks;
};

// ── PerformanceCertification (Release-level) ──────────────────────────────────

struct ReleasePerfBenchmark {
    std::string metric;
    double      measuredMs{0.0};
    double      budgetMs{0.0};
    bool        passed{false};
};

class ReleasePerformanceCertification {
public:
    static ReleasePerformanceCertification& instance();

    ReleasePerfBenchmark addBenchmark(const std::string& metric,
                                       double measuredMs,
                                       double budgetMs);

    const std::vector<ReleasePerfBenchmark>& allBenchmarks() const;
    size_t passedCount() const;
    bool   gradedA()     const;  // 100% pass rate

private:
    ReleasePerformanceCertification() = default;
    std::vector<ReleasePerfBenchmark> _benchmarks;
};

} // namespace nexus::release::certification
#endif // NEXUS_RELEASE_VALIDATORS_HPP
