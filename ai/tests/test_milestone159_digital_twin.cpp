#include <iostream>
#include <cassert>
#include "nexus/ai/digital_twin/digital_twin_manager.hpp"
#include "nexus/ai/digital_twin/knowledge_graph.hpp"
#include "nexus/ai/digital_twin/preference_manager.hpp"
#include "nexus/ai/digital_twin/decision_tracker.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 159: AI Digital Twin Test Suite ===" << std::endl;

    // 1. Digital Twin Manager Initialization
    std::cout << "[1/4] Testing Digital Twin Manager Initialization & Sync..." << std::endl;
    assert(DigitalTwinManager::instance().initializeTwin("."));
    assert(DigitalTwinManager::instance().syncKnowledgeGraph());
    std::cout << " -> Digital Twin Manager OK!" << std::endl;

    // 2. Knowledge Graph Node & Edge Relational Store
    std::cout << "[2/4] Testing Knowledge Graph Symbol & Dependency Graphing..." << std::endl;
    KnowledgeGraph::instance().addNode({"N1", "PROJECT", "Nexus IDE"});
    KnowledgeGraph::instance().addNode({"N2", "MODULE", "AI Platform"});
    KnowledgeGraph::instance().addEdge({"N1", "N2", "CONTAINS"});

    auto related = KnowledgeGraph::instance().queryRelatedNodes("N1");
    assert(related.size() == 1);
    assert(related[0].label == "AI Platform");
    std::cout << " -> Knowledge Graph OK!" << std::endl;

    // 3. User Preference Engine
    std::cout << "[3/4] Testing User Preference Learning Engine..." << std::endl;
    PreferenceManager::instance().setPreference("cpp_standard", "c++20");
    PreferenceManager::instance().setPreference("naming_convention", "camelCase");
    assert(PreferenceManager::instance().getPreference("cpp_standard") == "c++20");
    std::cout << " -> Preference Engine OK!" << std::endl;

    // 4. Decision Tracker Audit Trail
    std::cout << "[4/4] Testing Engineering Decision Audit Tracker..." << std::endl;
    DecisionTracker::instance().recordDecision("Adopted SQLite for vector database", true);
    DecisionTracker::instance().recordDecision("Rejected global raw pointer usage", false);

    auto history = DecisionTracker::instance().getDecisionHistory();
    assert(history.size() == 2);
    assert(history[0].accepted);
    assert(!history[1].accepted);
    std::cout << " -> Decision Tracker OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 159: AI DIGITAL TWIN TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
