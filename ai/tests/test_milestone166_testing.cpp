#include <iostream>
#include <cassert>
#include "nexus/ai/testing/testing_manager.hpp"
#include "nexus/ai/testing/unit_test_generator.hpp"
#include "nexus/ai/testing/mock_generator.hpp"
#include "nexus/ai/coverage/coverage_analyzer.hpp"
#include "nexus/ai/coverage/fuzz_testing_engine.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 166: AI Testing Platform Test Suite ===" << std::endl;

    // 1. Multi-Framework Unit Test Generation
    std::cout << "[1/4] Testing Automated Unit Test Suite Generation (GoogleTest & Catch2)..." << std::endl;
    auto gtestSuite = UnitTestGenerator::instance().generateTestsForFunction("void processData()", "GoogleTest");
    assert(gtestSuite.generatedTestCount > 0);
    assert(gtestSuite.requiresApproval);
    assert(gtestSuite.testCode.find("TEST(") != std::string::npos);

    auto catchSuite = UnitTestGenerator::instance().generateTestsForFunction("void processData()", "Catch2");
    assert(catchSuite.testCode.find("TEST_CASE(") != std::string::npos);
    std::cout << " -> Unit Test Generation OK!" << std::endl;

    // 2. Mock Class Synthesizer
    std::cout << "[2/4] Testing GoogleMock Class Synthesizer..." << std::endl;
    std::string mockCode = MockGenerator::instance().generateMockClass("class IService;");
    assert(!mockCode.empty());
    assert(mockCode.find("MOCK_METHOD") != std::string::npos);
    std::cout << " -> Mock Class Synthesizer OK!" << std::endl;

    // 3. Code Coverage Estimator
    std::cout << "[3/4] Testing Line & Branch Code Coverage Estimator..." << std::endl;
    auto cov = CoverageAnalyzer::instance().analyzeWorkspaceCoverage("build");
    assert(cov.lineCoveragePercentage > 90.0);
    assert(cov.totalLinesTested > 0);
    std::cout << " -> Code Coverage Estimator OK!" << std::endl;

    // 4. Mutation Fuzzing Crash Detector
    std::cout << "[4/4] Testing Fuzzing Engine Mutation Crash Detector..." << std::endl;
    auto fuzzResults = FuzzTestingEngine::instance().runFuzzSession("parseBinaryPacket", 1000);
    assert(!fuzzResults.empty());
    assert(fuzzResults[0].crashType == "HEAP_OVERFLOW");
    std::cout << " -> Fuzzing Crash Detector OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 166: AI TESTING PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
