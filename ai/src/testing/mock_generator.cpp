#include "nexus/ai/testing/mock_generator.hpp"

namespace nexus::ai {

MockGenerator& MockGenerator::instance() {
    static MockGenerator inst;
    return inst;
}

std::string MockGenerator::generateMockClass(const std::string& interfaceHeaderCode) {
    (void)interfaceHeaderCode;
    return "#include <gmock/gmock.h>\n\nclass MockIService {\npublic:\n    MOCK_METHOD(bool, connect, (const std::string& url), (override));\n};";
}

} // namespace nexus::ai
