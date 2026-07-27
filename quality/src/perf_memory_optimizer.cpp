#include "nexus/quality/perf_memory_optimizer.hpp"
#include <algorithm>
#include <numeric>
#include <cmath>

namespace nexus::quality {

// ── PerformanceOptimizer ──────────────────────────────────────────────────────

PerformanceOptimizer& PerformanceOptimizer::instance() {
    static PerformanceOptimizer inst;
    return inst;
}

PerfOptimization PerformanceOptimizer::recordOptimization(
    const std::string& subsystem,
    const std::string& metric,
    double beforeMs,
    double afterMs,
    const std::string& technique) {

    PerfOptimization o;
    o.subsystem      = subsystem;
    o.metric         = metric;
    o.beforeMs       = beforeMs;
    o.afterMs        = afterMs;
    o.technique      = technique;
    o.applied        = true;
    o.improvementPct = (beforeMs > 0.0)
        ? ((beforeMs - afterMs) / beforeMs) * 100.0
        : 0.0;
    _opts.push_back(o);
    return o;
}

PerfOptReport PerformanceOptimizer::generateReport() const {
    PerfOptReport r;
    r.optimizations = _opts;
    r.count         = _opts.size();
    if (!_opts.empty()) {
        const double sum = std::accumulate(
            _opts.begin(), _opts.end(), 0.0,
            [](double acc, const PerfOptimization& o) {
                return acc + o.improvementPct;
            });
        r.totalImprovementPct = sum / static_cast<double>(_opts.size());
    }
    return r;
}

const std::vector<PerfOptimization>& PerformanceOptimizer::allOptimizations() const {
    return _opts;
}

// ── MemoryOptimizer ───────────────────────────────────────────────────────────

MemoryOptimizer& MemoryOptimizer::instance() {
    static MemoryOptimizer inst;
    return inst;
}

MemOptimization MemoryOptimizer::recordOptimization(
    const std::string& subsystem,
    MemOptTechnique technique,
    size_t beforeBytes,
    size_t afterBytes,
    const std::string& description) {

    MemOptimization o;
    o.subsystem    = subsystem;
    o.technique    = technique;
    o.beforeBytes  = beforeBytes;
    o.afterBytes   = afterBytes;
    o.description  = description;
    o.reductionPct = (beforeBytes > 0)
        ? (static_cast<double>(beforeBytes - afterBytes) /
           static_cast<double>(beforeBytes)) * 100.0
        : 0.0;
    _opts.push_back(o);
    return o;
}

MemOptReport MemoryOptimizer::generateReport() const {
    MemOptReport r;
    r.optimizations = _opts;
    if (!_opts.empty()) {
        for (const auto& o : _opts) {
            if (o.beforeBytes > o.afterBytes)
                r.totalSavedBytes += o.beforeBytes - o.afterBytes;
        }
        const double sum = std::accumulate(
            _opts.begin(), _opts.end(), 0.0,
            [](double acc, const MemOptimization& o) {
                return acc + o.reductionPct;
            });
        r.avgReductionPct = sum / static_cast<double>(_opts.size());
    }
    return r;
}

const std::vector<MemOptimization>& MemoryOptimizer::allOptimizations() const {
    return _opts;
}

} // namespace nexus::quality
