#ifndef NEXUS_PERFORMANCE_ADVISOR_HPP
#define NEXUS_PERFORMANCE_ADVISOR_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct PerformanceRecommendation {
    std::string component;
    std::string issue;
    std::string recommendation;
    double estimatedSpeedupFactor{1.0};
};

class PerformanceAdvisor {
public:
    static PerformanceAdvisor& instance();

    std::vector<PerformanceRecommendation> auditWorkspacePerformance(const std::string& workspacePath);

private:
    PerformanceAdvisor() = default;
};

} // namespace nexus::ai

#endif // NEXUS_PERFORMANCE_ADVISOR_HPP
