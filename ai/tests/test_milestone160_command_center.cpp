#include <iostream>
#include <cassert>
#include "nexus/ai/command_center/command_center.hpp"
#include "nexus/ai/nlp/intent_classifier.hpp"
#include "nexus/ai/nlp/intent_engine.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 160: AI Command Center Test Suite ===" << std::endl;

    // 1. Natural Language Intent Classification
    std::cout << "[1/4] Testing Natural Language Intent Classifier..." << std::endl;
    auto buildIntent = IntentClassifier::instance().classifyPrompt("Build release mode for C++");
    assert(buildIntent.type == IntentType::BUILD_PROJECT);
    assert(buildIntent.confidenceScore > 0.9);

    auto commitIntent = IntentClassifier::instance().classifyPrompt("Commit my pending changes to git");
    assert(commitIntent.type == IntentType::GIT_COMMIT);
    std::cout << " -> Intent Classification OK!" << std::endl;

    // 2. Intent Engine Parameter Extraction
    std::cout << "[2/4] Testing Intent Engine Entity & Parameter Extraction..." << std::endl;
    auto params = IntentEngine::instance().parseUserCommand("Run unit tests with CTest");
    assert(params.intent.type == IntentType::RUN_TESTS);
    assert(!params.parameters["raw_input"].empty());
    std::cout << " -> Parameter Extraction OK!" << std::endl;

    // 3. Multi-Subsystem Command Router
    std::cout << "[3/4] Testing Command Router Routing to IDE Subsystems..." << std::endl;
    auto routeRes = CommandRouter::instance().routeCommand(params);
    assert(routeRes.dispatched);
    assert(routeRes.targetSubsystem == "CTest Runner");
    std::cout << " -> Subsystem Command Router OK!" << std::endl;

    // 4. End-to-End Command Center Dispatch
    std::cout << "[4/4] Testing End-to-End Command Center Dispatcher..." << std::endl;
    auto ccRes = CommandCenter::instance().processNaturalLanguageInput("Debug this crash in thread allocator");
    assert(ccRes.dispatched);
    assert(ccRes.targetSubsystem == "GDB/LLDB Debugger Engine");
    std::cout << " -> Command Center Dispatch OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 160: AI COMMAND CENTER TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
