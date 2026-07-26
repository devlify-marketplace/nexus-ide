#ifndef NEXUS_REVIEW_ASSISTANT_HPP
#define NEXUS_REVIEW_ASSISTANT_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct CodeReviewSummary {
    std::string prTitle;
    std::string riskLevel; // "LOW", "MEDIUM", "HIGH"
    std::vector<std::string> securityObservations;
    std::vector<std::string> performanceObservations;
    double testCoverageEstimate{85.0};
};

class ReviewAssistant {
public:
    static ReviewAssistant& instance();

    CodeReviewSummary generatePullRequestReview(const std::string& diffPatch);

private:
    ReviewAssistant() = default;
};

} // namespace nexus::ai

#endif // NEXUS_REVIEW_ASSISTANT_HPP
