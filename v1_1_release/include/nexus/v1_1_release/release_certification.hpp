#ifndef NEXUS_V1_1_RELEASE_CERTIFICATION_HPP
#define NEXUS_V1_1_RELEASE_CERTIFICATION_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::v1_1_release {

struct BenchmarkMetric {
    std::string subsystem;
    double executionTimeMs{0.0};
    double memoryUsageMb{0.0};
    bool passedSla{true};
};

struct Milestone208Summary {
    size_t totalMilestonesPassed{8};
    bool allTestsPassed{true};
    std::string releaseTag;
    std::vector<BenchmarkMetric> benchmarks;
};

class ReleaseCertificationEngine {
public:
    ReleaseCertificationEngine();
    ~ReleaseCertificationEngine();

    Milestone208Summary executeV1_1Certification();

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::v1_1_release

#endif // NEXUS_V1_1_RELEASE_CERTIFICATION_HPP
