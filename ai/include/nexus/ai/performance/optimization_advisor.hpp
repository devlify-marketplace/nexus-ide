#ifndef NEXUS_OPTIMIZATION_ADVISOR_HPP
#define NEXUS_OPTIMIZATION_ADVISOR_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct OptimizationSuggestion {
    std::string targetFunction;
    std::string currentBottleneck;
    std::string proposedCodeFix;
    double estimatedSpeedupFactor{1.0};
    bool requiresUserApproval{true};
};

class OptimizationAdvisor {
public:
    static OptimizationAdvisor& instance();

    std::vector<OptimizationSuggestion> generateOptimizationSuggestions(const std::string& workspacePath);

private:
    OptimizationAdvisor() = default;
};

} // namespace nexus::ai

#endif // NEXUS_OPTIMIZATION_ADVISOR_HPP
