#include "nexus/ai/digital_twin/decision_tracker.hpp"

namespace nexus::ai {

DecisionTracker& DecisionTracker::instance() {
    static DecisionTracker inst;
    return inst;
}

void DecisionTracker::recordDecision(const std::string& description, bool accepted) {
    EngineeringDecision dec;
    dec.decisionId = "DEC_" + std::to_string(m_history.size() + 1);
    dec.description = description;
    dec.accepted = accepted;
    dec.timestamp = "2026-07-26T06:30:00Z";
    m_history.push_back(dec);
}

std::vector<EngineeringDecision> DecisionTracker::getDecisionHistory() const {
    return m_history;
}

} // namespace nexus::ai
