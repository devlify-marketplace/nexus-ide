#ifndef NEXUS_DECISION_TRACKER_HPP
#define NEXUS_DECISION_TRACKER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct EngineeringDecision {
    std::string decisionId;
    std::string description;
    bool accepted{true};
    std::string timestamp;
};

class DecisionTracker {
public:
    static DecisionTracker& instance();

    void recordDecision(const std::string& description, bool accepted);
    std::vector<EngineeringDecision> getDecisionHistory() const;

private:
    DecisionTracker() = default;
    std::vector<EngineeringDecision> m_history;
};

} // namespace nexus::ai

#endif // NEXUS_DECISION_TRACKER_HPP
