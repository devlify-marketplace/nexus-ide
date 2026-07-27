#ifndef NEXUS_ENTERPRISE_PERF_COMPAT_CERT_HPP
#define NEXUS_ENTERPRISE_PERF_COMPAT_CERT_HPP

#include <string>
#include <vector>

namespace nexus::enterprise::certification {

// ── PerformanceCertification ─────────────────────────────────────────────────

struct PerfBenchmark {
    std::string operation;
    double measuredMs{0.0};
    double budgetMs{0.0};       // SLA ceiling
    bool passedSLA{false};
};

struct PerformanceCertReport {
    std::vector<PerfBenchmark> benchmarks;
    int totalBenchmarks{0};
    int passedBenchmarks{0};
    bool certified{false};
    std::string grade;  // "A" | "B" | "C" | "FAIL"
};

class PerformanceCertification {
public:
    static PerformanceCertification& instance();

    PerfBenchmark addBenchmark(const std::string& operation,
                                double measuredMs,
                                double budgetMs);

    PerformanceCertReport generateReport(
        const std::vector<PerfBenchmark>& benchmarks);

private:
    PerformanceCertification() = default;
};

// ── CompatibilityCertification ───────────────────────────────────────────────

enum class TargetOS   { windows, linux, macos };
enum class TargetMode { offline, cloud, hybrid, enterprise };

struct CompatibilityResult {
    std::string target;    // "Windows 10/11", "Ubuntu 22.04", "macOS 13+"
    TargetOS    os;
    TargetMode  mode;
    bool compatible{true};
    std::string note;
};

struct CompatibilityCertReport {
    std::vector<CompatibilityResult> results;
    int totalTargets{0};
    int compatibleTargets{0};
    bool certified{false};
};

class CompatibilityCertification {
public:
    static CompatibilityCertification& instance();

    CompatibilityResult testTarget(const std::string& target,
                                    TargetOS os,
                                    TargetMode mode,
                                    bool compatible,
                                    const std::string& note = "");

    CompatibilityCertReport generateReport(
        const std::vector<CompatibilityResult>& results);

private:
    CompatibilityCertification() = default;
};

// ── ScalabilityCertification ────────────────────────────────────────────────

struct ScalabilityTier {
    std::string label;          // "10 users", "100 users", "10,000 users"
    int concurrentUsers{0};
    double p95LatencyMs{0.0};
    double throughputRps{0.0};  // requests per second
    bool passed{false};
};

struct ScalabilityCertReport {
    std::vector<ScalabilityTier> tiers;
    int maxVerifiedUsers{0};
    bool certified{false};
};

class ScalabilityCertification {
public:
    static ScalabilityCertification& instance();

    ScalabilityTier addTier(const std::string& label,
                             int users,
                             double p95LatencyMs,
                             double throughputRps,
                             double latencyBudgetMs = 500.0);

    ScalabilityCertReport generateReport(
        const std::vector<ScalabilityTier>& tiers);

private:
    ScalabilityCertification() = default;
};

} // namespace nexus::enterprise::certification

#endif // NEXUS_ENTERPRISE_PERF_COMPAT_CERT_HPP
