#include "nexus/qa_agent/autonomous_test_generator.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::qa_agent;

int main() {
    std::cout << "=== Nexus IDE Milestone 214: Autonomous QA & Test Generator Agent Test ===" << std::endl;

    AutonomousTestGenerator agent;

    std::cout << "[1/2] Analyzing Source File & Generating Unit/E2E Test Suites..." << std::endl;
    auto suite = agent.generateTestsForSourceFile("/root/src/auth.rs");
    assert(suite.buildSuccess);
    assert(suite.generatedTestCount == 2);
    std::cout << " -> Generated Test Count : " << suite.generatedTestCount << std::endl;
    std::cout << " -> Target Code Coverage : " << suite.codeCoveragePercent << "%" << std::endl;

    std::cout << "\n[2/2] Inspecting Generated E2E Playwright & Unit Test Diffs..." << std::endl;
    for (const auto& t : suite.tests) {
        std::cout << " -> [" << t.testId << " - " << t.testType << "]: " << t.expectedAssertions << " assertions" << std::endl;
        std::cout << t.testCode << "\n" << std::endl;
    }

    std::cout << "============================================================" << std::endl;
    std::cout << "MILESTONE 214: AUTONOMOUS QA AGENT PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
