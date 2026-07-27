#ifndef NEXUS_THREAD_SECURITY_VALIDATOR_HPP
#define NEXUS_THREAD_SECURITY_VALIDATOR_HPP

#include <string>
#include <vector>

namespace nexus::quality {

// ── ThreadSafetyValidator ─────────────────────────────────────────────────────

enum class ThreadIssue { none, potentialDeadlock, raceCondition, missingLock };

struct ThreadSafetyResult {
    std::string module;
    ThreadIssue issue{ThreadIssue::none};
    bool        mutexesCorrect{true};
    bool        noDeadlock{true};
    bool        noRaceCondition{true};
    bool        backgroundWorkersIsolated{true};
    bool        passed{true};
    std::string detail;
};

struct ThreadSafetyReport {
    std::vector<ThreadSafetyResult> results;
    int totalModules{0};
    int safeModules{0};
    bool certified{false};
};

class ThreadSafetyValidator {
public:
    static ThreadSafetyValidator& instance();

    ThreadSafetyResult validateModule(const std::string& module,
                                       bool mutexesCorrect,
                                       bool noDeadlock,
                                       bool noRaceCondition,
                                       bool workersIsolated,
                                       const std::string& detail = "");

    ThreadSafetyReport generateReport() const;
    const std::vector<ThreadSafetyResult>& allResults() const;

private:
    ThreadSafetyValidator() = default;
    std::vector<ThreadSafetyResult> _results;
};

// ── SecurityValidator ─────────────────────────────────────────────────────────

enum class SecurityArea {
    authentication, authorization, encryption,
    pluginIsolation, secretsHandling, certificates,
    networkSecurity, fileSecurity,
};

struct SecurityValidationResult {
    SecurityArea area;
    std::string  label;
    bool         passed{true};
    std::string  detail;
    std::string  mitigationNote;
};

struct SecurityValidationReport {
    std::vector<SecurityValidationResult> results;
    int totalAreas{0};
    int passedAreas{0};
    bool certified{false};
};

class SecurityValidator {
public:
    static SecurityValidator& instance();

    SecurityValidationResult validateArea(SecurityArea area,
                                           const std::string& label,
                                           bool passed,
                                           const std::string& detail,
                                           const std::string& mitigationNote = "");

    SecurityValidationReport generateReport() const;
    const std::vector<SecurityValidationResult>& allResults() const;
    bool fullyCertified() const;

private:
    SecurityValidator() = default;
    std::vector<SecurityValidationResult> _results;
};

// ── BenchmarkManager ─────────────────────────────────────────────────────────

struct Benchmark {
    std::string subsystem;
    std::string metric;
    double      valueMs{0.0};
    double      budgetMs{0.0};
    std::string unit;
    bool        passed{false};
};

struct BenchmarkReport {
    std::vector<Benchmark> benchmarks;
    int  totalBenchmarks{0};
    int  passedBenchmarks{0};
    bool certified{false};
    std::string grade;   // "A", "B", "C", "FAIL"
};

class BenchmarkManager {
public:
    static BenchmarkManager& instance();

    Benchmark addBenchmark(const std::string& subsystem,
                            const std::string& metric,
                            double value,
                            double budget,
                            const std::string& unit = "ms");

    BenchmarkReport generateReport() const;
    const std::vector<Benchmark>& allBenchmarks() const;

private:
    BenchmarkManager() = default;
    std::vector<Benchmark> _benchmarks;
};

} // namespace nexus::quality
#endif // NEXUS_THREAD_SECURITY_VALIDATOR_HPP
