#ifndef NEXUS_BENCHMARK_ENGINE_HPP
#define NEXUS_BENCHMARK_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct BenchmarkResult {
    std::string benchmarkName;
    double operationsPerSec{0.0};
    double latencyMs{0.0};
    bool isRegression{false};
};

class BenchmarkEngine {
public:
    static BenchmarkEngine& instance();

    std::vector<BenchmarkResult> runSuite(const std::string& suiteName);

private:
    BenchmarkEngine() = default;
};

} // namespace nexus::ai

#endif // NEXUS_BENCHMARK_ENGINE_HPP
