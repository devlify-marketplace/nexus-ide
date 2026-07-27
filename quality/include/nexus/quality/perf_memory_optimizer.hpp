#ifndef NEXUS_PERF_MEMORY_OPTIMIZER_HPP
#define NEXUS_PERF_MEMORY_OPTIMIZER_HPP

#include <string>
#include <vector>

namespace nexus::quality {

// ── PerformanceOptimizer ──────────────────────────────────────────────────────

struct PerfOptimization {
    std::string subsystem;
    std::string metric;
    double      beforeMs{0.0};
    double      afterMs{0.0};
    double      improvementPct{0.0};
    std::string technique;       // "lazy-init", "cache", "async", "SIMD", …
    bool        applied{true};
};

struct PerfOptReport {
    std::vector<PerfOptimization> optimizations;
    double totalImprovementPct{0.0}; // avg
    size_t count{0};
};

class PerformanceOptimizer {
public:
    static PerformanceOptimizer& instance();

    PerfOptimization recordOptimization(const std::string& subsystem,
                                         const std::string& metric,
                                         double beforeMs,
                                         double afterMs,
                                         const std::string& technique);

    PerfOptReport generateReport() const;
    const std::vector<PerfOptimization>& allOptimizations() const;

private:
    PerformanceOptimizer() = default;
    std::vector<PerfOptimization> _opts;
};

// ── MemoryOptimizer ───────────────────────────────────────────────────────────

enum class MemOptTechnique {
    objectPooling, smallBufferOpt, lazyAllocation, cacheLineAlignment,
    smartPointerConsolidation, stringInterning, viewOptimization,
};

struct MemOptimization {
    std::string      subsystem;
    MemOptTechnique  technique;
    size_t           beforeBytes{0};
    size_t           afterBytes{0};
    double           reductionPct{0.0};
    std::string      description;
};

struct MemOptReport {
    std::vector<MemOptimization> optimizations;
    size_t totalSavedBytes{0};
    double avgReductionPct{0.0};
};

class MemoryOptimizer {
public:
    static MemoryOptimizer& instance();

    MemOptimization recordOptimization(const std::string& subsystem,
                                        MemOptTechnique technique,
                                        size_t beforeBytes,
                                        size_t afterBytes,
                                        const std::string& description);

    MemOptReport generateReport() const;
    const std::vector<MemOptimization>& allOptimizations() const;

private:
    MemoryOptimizer() = default;
    std::vector<MemOptimization> _opts;
};

} // namespace nexus::quality
#endif // NEXUS_PERF_MEMORY_OPTIMIZER_HPP
