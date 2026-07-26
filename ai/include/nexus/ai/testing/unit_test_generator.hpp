#ifndef NEXUS_UNIT_TEST_GENERATOR_HPP
#define NEXUS_UNIT_TEST_GENERATOR_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct GeneratedTestSuite {
    std::string framework; // "GoogleTest", "Catch2", "pytest"
    std::string testCode;
    size_t generatedTestCount{0};
    bool requiresApproval{true};
};

class UnitTestGenerator {
public:
    static UnitTestGenerator& instance();

    GeneratedTestSuite generateTestsForFunction(const std::string& functionSignature, const std::string& framework = "GoogleTest");

private:
    UnitTestGenerator() = default;
};

} // namespace nexus::ai

#endif // NEXUS_UNIT_TEST_GENERATOR_HPP
