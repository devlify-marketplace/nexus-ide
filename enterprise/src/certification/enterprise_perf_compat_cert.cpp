#include "nexus/enterprise/certification/enterprise_perf_compat_cert.hpp"
#include <algorithm>

namespace nexus::enterprise::certification {

// ── PerformanceCertification ─────────────────────────────────────────────────

PerformanceCertification& PerformanceCertification::instance() {
    static PerformanceCertification inst;
    return inst;
}

PerfBenchmark PerformanceCertification::addBenchmark(
    const std::string& operation, double measuredMs, double budgetMs) {
    return PerfBenchmark{operation, measuredMs, budgetMs, measuredMs <= budgetMs};
}

PerformanceCertReport PerformanceCertification::generateReport(
    const std::vector<PerfBenchmark>& benchmarks) {

    PerformanceCertReport r;
    r.benchmarks       = benchmarks;
    r.totalBenchmarks  = static_cast<int>(benchmarks.size());
    r.passedBenchmarks = static_cast<int>(std::count_if(
        benchmarks.begin(), benchmarks.end(),
        [](const PerfBenchmark& b) { return b.passedSLA; }));

    const double ratio = r.totalBenchmarks > 0
        ? static_cast<double>(r.passedBenchmarks) / r.totalBenchmarks
        : 0.0;

    r.certified = r.passedBenchmarks == r.totalBenchmarks;
    r.grade     = ratio >= 1.0 ? "A"
                : ratio >= 0.9 ? "B"
                : ratio >= 0.7 ? "C"
                :                "FAIL";
    return r;
}

// ── CompatibilityCertification ───────────────────────────────────────────────

CompatibilityCertification& CompatibilityCertification::instance() {
    static CompatibilityCertification inst;
    return inst;
}

CompatibilityResult CompatibilityCertification::testTarget(
    const std::string& target,
    TargetOS os, TargetMode mode,
    bool compatible,
    const std::string& note) {
    return CompatibilityResult{target, os, mode, compatible, note};
}

CompatibilityCertReport CompatibilityCertification::generateReport(
    const std::vector<CompatibilityResult>& results) {

    CompatibilityCertReport r;
    r.results       = results;
    r.totalTargets  = static_cast<int>(results.size());
    r.compatibleTargets = static_cast<int>(std::count_if(
        results.begin(), results.end(),
        [](const CompatibilityResult& c) { return c.compatible; }));
    r.certified = r.compatibleTargets == r.totalTargets;
    return r;
}

// ── ScalabilityCertification ─────────────────────────────────────────────────

ScalabilityCertification& ScalabilityCertification::instance() {
    static ScalabilityCertification inst;
    return inst;
}

ScalabilityTier ScalabilityCertification::addTier(
    const std::string& label, int users,
    double p95LatencyMs, double throughputRps,
    double latencyBudgetMs) {
    return ScalabilityTier{label, users, p95LatencyMs, throughputRps,
                            p95LatencyMs <= latencyBudgetMs};
}

ScalabilityCertReport ScalabilityCertification::generateReport(
    const std::vector<ScalabilityTier>& tiers) {

    ScalabilityCertReport r;
    r.tiers       = tiers;
    r.maxVerifiedUsers = 0;

    for (const auto& t : tiers) {
        if (t.passed) r.maxVerifiedUsers = std::max(r.maxVerifiedUsers, t.concurrentUsers);
    }
    r.certified = !tiers.empty() && std::all_of(
        tiers.begin(), tiers.end(),
        [](const ScalabilityTier& t) { return t.passed; });
    return r;
}

} // namespace nexus::enterprise::certification
