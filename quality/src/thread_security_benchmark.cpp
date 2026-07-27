#include "nexus/quality/thread_security_benchmark.hpp"
#include <algorithm>
#include <numeric>

namespace nexus::quality {

// ── ThreadSafetyValidator ─────────────────────────────────────────────────────

ThreadSafetyValidator& ThreadSafetyValidator::instance() {
    static ThreadSafetyValidator inst;
    return inst;
}

ThreadSafetyResult ThreadSafetyValidator::validateModule(
    const std::string& module,
    bool mutexesCorrect, bool noDeadlock,
    bool noRaceCondition, bool workersIsolated,
    const std::string& detail) {

    ThreadSafetyResult r;
    r.module                    = module;
    r.mutexesCorrect            = mutexesCorrect;
    r.noDeadlock                = noDeadlock;
    r.noRaceCondition           = noRaceCondition;
    r.backgroundWorkersIsolated = workersIsolated;
    r.passed = mutexesCorrect && noDeadlock && noRaceCondition && workersIsolated;
    r.issue  = ThreadIssue::none;
    if (!noDeadlock)       r.issue = ThreadIssue::potentialDeadlock;
    else if (!noRaceCondition) r.issue = ThreadIssue::raceCondition;
    else if (!mutexesCorrect)  r.issue = ThreadIssue::missingLock;
    r.detail = detail;
    _results.push_back(r);
    return r;
}

ThreadSafetyReport ThreadSafetyValidator::generateReport() const {
    ThreadSafetyReport rep;
    rep.results      = _results;
    rep.totalModules = static_cast<int>(_results.size());
    rep.safeModules  = static_cast<int>(std::count_if(
        _results.begin(), _results.end(),
        [](const ThreadSafetyResult& r) { return r.passed; }));
    rep.certified = rep.safeModules == rep.totalModules;
    return rep;
}

const std::vector<ThreadSafetyResult>& ThreadSafetyValidator::allResults() const {
    return _results;
}

// ── SecurityValidator ─────────────────────────────────────────────────────────

SecurityValidator& SecurityValidator::instance() {
    static SecurityValidator inst;
    return inst;
}

SecurityValidationResult SecurityValidator::validateArea(
    SecurityArea area, const std::string& label,
    bool passed, const std::string& detail,
    const std::string& mitigationNote) {

    SecurityValidationResult r;
    r.area           = area;
    r.label          = label;
    r.passed         = passed;
    r.detail         = detail;
    r.mitigationNote = mitigationNote;
    _results.push_back(r);
    return r;
}

SecurityValidationReport SecurityValidator::generateReport() const {
    SecurityValidationReport rep;
    rep.results     = _results;
    rep.totalAreas  = static_cast<int>(_results.size());
    rep.passedAreas = static_cast<int>(std::count_if(
        _results.begin(), _results.end(),
        [](const SecurityValidationResult& r) { return r.passed; }));
    rep.certified = rep.passedAreas == rep.totalAreas;
    return rep;
}

const std::vector<SecurityValidationResult>& SecurityValidator::allResults() const {
    return _results;
}

bool SecurityValidator::fullyCertified() const {
    return !_results.empty() && std::all_of(
        _results.begin(), _results.end(),
        [](const SecurityValidationResult& r) { return r.passed; });
}

// ── BenchmarkManager ─────────────────────────────────────────────────────────

BenchmarkManager& BenchmarkManager::instance() {
    static BenchmarkManager inst;
    return inst;
}

Benchmark BenchmarkManager::addBenchmark(
    const std::string& subsystem,
    const std::string& metric,
    double value, double budget,
    const std::string& unit) {

    Benchmark b;
    b.subsystem = subsystem;
    b.metric    = metric;
    b.valueMs   = value;
    b.budgetMs  = budget;
    b.unit      = unit;
    b.passed    = value <= budget;
    _benchmarks.push_back(b);
    return b;
}

BenchmarkReport BenchmarkManager::generateReport() const {
    BenchmarkReport rep;
    rep.benchmarks       = _benchmarks;
    rep.totalBenchmarks  = static_cast<int>(_benchmarks.size());
    rep.passedBenchmarks = static_cast<int>(std::count_if(
        _benchmarks.begin(), _benchmarks.end(),
        [](const Benchmark& b) { return b.passed; }));

    // Grade: A = 100%, B = ≥90%, C = ≥75%, FAIL = <75%
    if (rep.totalBenchmarks == 0) {
        rep.grade = "N/A";
    } else {
        const double pct = static_cast<double>(rep.passedBenchmarks) /
                           static_cast<double>(rep.totalBenchmarks) * 100.0;
        if      (pct == 100.0) rep.grade = "A";
        else if (pct >=  90.0) rep.grade = "B";
        else if (pct >=  75.0) rep.grade = "C";
        else                   rep.grade = "FAIL";
    }
    rep.certified = rep.passedBenchmarks == rep.totalBenchmarks;
    return rep;
}

const std::vector<Benchmark>& BenchmarkManager::allBenchmarks() const {
    return _benchmarks;
}

} // namespace nexus::quality
