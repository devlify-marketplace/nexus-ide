#include "nexus/ai/code/test_generator.hpp"

namespace nexus::ai {

TestGenerator& TestGenerator::instance() {
    static TestGenerator inst;
    return inst;
}

std::string TestGenerator::generateGoogleTest(const std::string& className, const std::string& classHeaderContent) {
    (void)classHeaderContent;
    return "#include <gtest/gtest.h>\n\nTEST(" + className + "Test, BasicAssertions) {\n    EXPECT_TRUE(true);\n}\n";
}

std::string TestGenerator::generateCTestScript(const std::string& targetName) {
    return "add_test(NAME " + targetName + "Test COMMAND " + targetName + ")";
}

} // namespace nexus::ai
