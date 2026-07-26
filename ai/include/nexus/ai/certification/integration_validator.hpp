#ifndef NEXUS_INTEGRATION_VALIDATOR_HPP
#define NEXUS_INTEGRATION_VALIDATOR_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct IntegrationEdge {
    std::string fromSubsystem;
    std::string toSubsystem;
    std::string apiMethod;
    bool compatible{true};
};

struct IntegrationReport {
    std::vector<IntegrationEdge> edges;
    size_t totalIntegrationPoints{0};
    size_t passedIntegrationPoints{0};
    bool allCompatible{false};
};

class IntegrationValidator {
public:
    static IntegrationValidator& instance();

    IntegrationReport validatePlatformIntegration();

private:
    IntegrationValidator() = default;
};

} // namespace nexus::ai

#endif // NEXUS_INTEGRATION_VALIDATOR_HPP
