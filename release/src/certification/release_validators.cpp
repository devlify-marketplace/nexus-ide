#include "nexus/release/certification/release_validators.hpp"
#include <algorithm>

namespace nexus::release::certification {

// ── InstallerValidator ────────────────────────────────────────────────────────

InstallerValidator& InstallerValidator::instance() {
    static InstallerValidator inst;
    return inst;
}

InstallerCheckResult InstallerValidator::validateInstaller(
    InstallerFormat format,
    bool integrity, bool signature,
    bool silentInstall, bool uninstall, bool upgrade) {

    InstallerCheckResult r;
    r.format          = format;
    r.integrityOk     = integrity;
    r.signatureOk     = signature;
    r.silentInstallOk = silentInstall;
    r.uninstallOk     = uninstall;
    r.upgradeOk       = upgrade;
    r.passed          = integrity && signature && silentInstall && uninstall && upgrade;
    _results.push_back(r);
    return r;
}

const std::vector<InstallerCheckResult>& InstallerValidator::allResults() const {
    return _results;
}

size_t InstallerValidator::passedCount() const {
    return static_cast<size_t>(std::count_if(
        _results.begin(), _results.end(),
        [](const InstallerCheckResult& r) { return r.passed; }));
}

size_t InstallerValidator::failedCount() const {
    return _results.size() - passedCount();
}

// ── CompatibilityValidator ────────────────────────────────────────────────────

CompatibilityValidator& CompatibilityValidator::instance() {
    static CompatibilityValidator inst;
    return inst;
}

OsCompatResult CompatibilityValidator::validateOs(
    TargetOsVariant os, const std::string& label,
    bool core, bool installer, bool update, bool plugin, bool ai) {

    OsCompatResult r;
    r.os          = os;
    r.label       = label;
    r.coreOk      = core;
    r.installerOk = installer;
    r.updateOk    = update;
    r.pluginOk    = plugin;
    r.aiOk        = ai;
    r.passed      = core && installer && update && plugin && ai;
    _results.push_back(r);
    return r;
}

const std::vector<OsCompatResult>& CompatibilityValidator::allResults() const {
    return _results;
}

size_t CompatibilityValidator::passedCount() const {
    return static_cast<size_t>(std::count_if(
        _results.begin(), _results.end(),
        [](const OsCompatResult& r) { return r.passed; }));
}

// ── MarketplaceValidator ──────────────────────────────────────────────────────

MarketplaceValidator& MarketplaceValidator::instance() {
    static MarketplaceValidator inst;
    return inst;
}

MarketplaceCheckResult MarketplaceValidator::validateCheck(
    const std::string& check, bool passed, const std::string& detail) {
    MarketplaceCheckResult r{check, passed, detail};
    _checks.push_back(r);
    return r;
}

const std::vector<MarketplaceCheckResult>& MarketplaceValidator::allChecks() const {
    return _checks;
}

size_t MarketplaceValidator::passedCount() const {
    return static_cast<size_t>(std::count_if(
        _checks.begin(), _checks.end(),
        [](const MarketplaceCheckResult& c) { return c.passed; }));
}

// ── SecurityCertification ─────────────────────────────────────────────────────

SecurityCertification& SecurityCertification::instance() {
    static SecurityCertification inst;
    return inst;
}

SecurityCheck SecurityCertification::auditArea(
    const std::string& area, bool passed, const std::string& detail) {
    SecurityCheck c{area, passed, detail};
    _checks.push_back(c);
    return c;
}

const std::vector<SecurityCheck>& SecurityCertification::allChecks() const {
    return _checks;
}

size_t SecurityCertification::passedCount() const {
    return static_cast<size_t>(std::count_if(
        _checks.begin(), _checks.end(),
        [](const SecurityCheck& c) { return c.passed; }));
}

bool SecurityCertification::fullyCertified() const {
    return !_checks.empty() && passedCount() == _checks.size();
}

// ── ReleasePerformanceCertification ───────────────────────────────────────────

ReleasePerformanceCertification& ReleasePerformanceCertification::instance() {
    static ReleasePerformanceCertification inst;
    return inst;
}

ReleasePerfBenchmark ReleasePerformanceCertification::addBenchmark(
    const std::string& metric, double measuredMs, double budgetMs) {
    ReleasePerfBenchmark b;
    b.metric     = metric;
    b.measuredMs = measuredMs;
    b.budgetMs   = budgetMs;
    b.passed     = measuredMs <= budgetMs;
    _benchmarks.push_back(b);
    return b;
}

const std::vector<ReleasePerfBenchmark>&
ReleasePerformanceCertification::allBenchmarks() const { return _benchmarks; }

size_t ReleasePerformanceCertification::passedCount() const {
    return static_cast<size_t>(std::count_if(
        _benchmarks.begin(), _benchmarks.end(),
        [](const ReleasePerfBenchmark& b) { return b.passed; }));
}

bool ReleasePerformanceCertification::gradedA() const {
    return !_benchmarks.empty() && passedCount() == _benchmarks.size();
}

} // namespace nexus::release::certification
