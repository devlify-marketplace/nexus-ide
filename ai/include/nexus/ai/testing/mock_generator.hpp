#ifndef NEXUS_MOCK_GENERATOR_HPP
#define NEXUS_MOCK_GENERATOR_HPP

#include <string>

namespace nexus::ai {

class MockGenerator {
public:
    static MockGenerator& instance();

    std::string generateMockClass(const std::string& interfaceHeaderCode);

private:
    MockGenerator() = default;
};

} // namespace nexus::ai

#endif // NEXUS_MOCK_GENERATOR_HPP
