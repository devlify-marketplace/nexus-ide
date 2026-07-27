#ifndef NEXUS_QA_AUTONOMOUS_TEST_GENERATOR_HPP
#define NEXUS_QA_AUTONOMOUS_TEST_GENERATOR_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::qa_agent {

struct GeneratedTestCase {
    std::string testId;
    std::string testType; // "unit", "e2e_playwright", "integration"
    std::string targetFilePath;
    std::string testCode;
    size_t expectedAssertions{0};
};

struct TestSuiteResult {
    size_t generatedTestCount{0};
    size_t codeCoveragePercent{96};
    std::vector<GeneratedTestCase> tests;
    bool buildSuccess{true};
};

class AutonomousTestGenerator {
public:
    AutonomousTestGenerator();
    ~AutonomousTestGenerator();

    TestSuiteResult generateTestsForSourceFile(const std::string& sourceFilePath);

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::qa_agent

#endif // NEXUS_QA_AUTONOMOUS_TEST_GENERATOR_HPP
