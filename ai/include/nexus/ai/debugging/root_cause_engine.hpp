#ifndef NEXUS_ROOT_CAUSE_ENGINE_HPP
#define NEXUS_ROOT_CAUSE_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct RootCauseAnalysis {
    std::string primaryCause;
    double confidenceScore{0.0}; // 0.0 - 1.0
    std::vector<std::string> evidenceChain;
    std::vector<std::string> alternativeExplanations;
};

class RootCauseEngine {
public:
    static RootCauseEngine& instance();

    RootCauseAnalysis analyze(const std::string& diagnosticInput);

private:
    RootCauseEngine() = default;
};

} // namespace nexus::ai

#endif // NEXUS_ROOT_CAUSE_ENGINE_HPP
