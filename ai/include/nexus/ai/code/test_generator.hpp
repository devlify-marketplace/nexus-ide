#ifndef NEXUS_TEST_GENERATOR_HPP
#define NEXUS_TEST_GENERATOR_HPP

#include <string>

namespace nexus::ai {

class TestGenerator {
public:
    static TestGenerator& instance();

    std::string generateGoogleTest(const std::string& className, const std::string& classHeaderContent);
    std::string generateCTestScript(const std::string& targetName);

private:
    TestGenerator() = default;
};

} // namespace nexus::ai

#endif // NEXUS_TEST_GENERATOR_HPP
