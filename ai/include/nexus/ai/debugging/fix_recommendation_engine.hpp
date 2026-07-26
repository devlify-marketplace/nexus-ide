#ifndef NEXUS_FIX_RECOMMENDATION_ENGINE_HPP
#define NEXUS_FIX_RECOMMENDATION_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct FixRecommendation {
    std::string title;
    std::string patchDiff;
    double regressionRisk{0.0}; // 0.0 (none) to 1.0 (high)
    bool requiresApproval{true};
};

class FixRecommendationEngine {
public:
    static FixRecommendationEngine& instance();

    std::vector<FixRecommendation> generateFixes(const std::string& diagnosticSummary);

private:
    FixRecommendationEngine() = default;
};

} // namespace nexus::ai

#endif // NEXUS_FIX_RECOMMENDATION_ENGINE_HPP
